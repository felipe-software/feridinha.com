import { describe, expect, test } from "bun:test";
import {
    parseHtml,
    parseInstagramHtml,
    parseInstagramPage,
    parseRedditHtml,
    parseTiktokHtml,
    parseTwitterHtml,
} from "@/services/external-post/parser";
import { INSTAGRAM_HTML, instagramPageHtml, REDDIT_HTML, TIKTOK_HTML } from "./externalPostFixtures";

const PROXY = "https://www.uuinstagram.com";

describe("externalPostParser", () => {
    describe("parseInstagramPage", () => {
        const video = { video_versions: [{ url: "https://cdn.test/hd.mp4" }, { url: "https://cdn.test/sd.mp4" }] };
        const image = { image_versions2: { candidates: [{ url: "https://cdn.test/1.jpg" }] } };

        test("usa o vídeo mesmo quando a página também traz a capa", () => {
            const html = instagramPageHtml({
                ...video,
                ...image,
                user: { username: "example" },
                caption: { text: "Legenda" },
            });
            expect(parseInstagramPage(html)).toEqual({
                contentUrl: "https://cdn.test/hd.mp4",
                contentType: "VIDEO",
                title: "@example",
                description: "Legenda",
            });
        });

        test("aceita foto sem vídeo nem legenda", () => {
            const html = instagramPageHtml({ ...image, video_versions: null, caption: null });
            expect(parseInstagramPage(html)).toMatchObject({
                contentUrl: "https://cdn.test/1.jpg",
                contentType: "IMAGE",
            });
        });

        test("usa o primeiro item do carrossel", () => {
            const html = instagramPageHtml({ carousel_media: [image, video] });
            expect(parseInstagramPage(html).contentUrl).toBe("https://cdn.test/1.jpg");
        });

        test("falha quando a página não traz o post", () => {
            expect(() => parseInstagramPage(instagramPageHtml(null))).toThrow();
            expect(() => parseInstagramPage("<html>login</html>")).toThrow();
        });
    });

    describe("parseInstagramHtml", () => {
        test("extrai videoUrl, title e description", () => {
            const result = parseInstagramHtml(INSTAGRAM_HTML, PROXY);
            expect(result.contentUrl).toBe("https://instafix.zzinstagram.com/videos/REEL0000001/1");
            expect(result.title).toBe("@example_user");
            expect(result.description).toContain("Légende d'exemple");
        });

        test("normaliza URL relativa de vídeo de Story usando o proxy do Instagram", () => {
            const result = parseInstagramHtml(`
                <meta name="twitter:title" content="@story.user">
                <meta property="og:video:secure_url" content="/videos/STORY000001/1">
                <meta property="og:image" content="/images/STORY000001/1.jpg">
            `, PROXY);

            expect(result).toMatchObject({
                contentUrl: "https://www.uuinstagram.com/videos/STORY000001/1",
                contentType: "VIDEO",
                title: "@story.user",
            });
        });

        test("normaliza URL relativa de imagem de Story usando o proxy do Instagram", () => {
            const result = parseInstagramHtml(
                '<meta property="og:image" content="/images/story-image.webp">',
                PROXY,
            );

            expect(result).toEqual({
                contentUrl: "https://www.uuinstagram.com/images/story-image.webp",
                contentType: "IMAGE",
            });
        });

        test("decodifica entidades e usa só a primeira meta tag repetida", () => {
            const result = parseInstagramHtml(`
                <META PROPERTY='og:video' content='https://cdn.example.com/v.mp4?a=1&amp;b=2'>
                <meta property="og:video" content="https://cdn.example.com/other.mp4">
                <meta property="og:title" content="">
                <meta name="twitter:title" content="Tom &amp; Jerry &#39;s">
            `, PROXY);

            expect(result.contentUrl).toBe("https://cdn.example.com/v.mp4?a=1&b=2");
            expect(result.title).toBe("Tom & Jerry 's");
        });

        test("preserva URL absoluta de mídia", () => {
            const result = parseInstagramHtml(
                '<meta property="og:video" content="https://cdn.example.com/video.mp4">',
                PROXY,
            );

            expect(result.contentUrl).toBe("https://cdn.example.com/video.mp4");
        });
    });

    describe("parseTiktokHtml", () => {
        test("extrai videoUrl, title e description", () => {
            const result = parseTiktokHtml(TIKTOK_HTML);
            expect(result.contentUrl).toBe("https://offload.tnktok.com/generate/video/1234567890123456789.mp4");
            expect(result.title).toBe("Usuário Exemplo (@example.user)");
            expect(result.description).toContain("Descrição de exemplo");
        });
    });

    describe("parseRedditHtml", () => {
        test("extrai videoUrl, title, subreddit e description", () => {
            const result = parseRedditHtml(REDDIT_HTML);
            expect(result.contentUrl).toMatch(/^https:\/\//);
            expect(result.contentUrl).toContain("vxreddit.com");
            expect(result.title).toBe("Example post");
        });

        test("aceita imagem e fallback de subreddit no creator", () => {
            const result = parseRedditHtml(`
                <meta name="twitter:image" content="https://preview.redd.it/image.png">
                <meta name="twitter:creator" content="user on r/typescript">
                <meta name="twitter:title" content="Image post">
            `);
            expect(result.contentType).toBe("IMAGE");
            expect(result.contentUrl).toBe("https://preview.redd.it/image.png");
        });
    });

    describe("parseTwitterHtml", () => {
        test("extrai vídeo e usa fallbacks twitter", () => {
            const result = parseTwitterHtml(`
                <meta name="twitter:player:stream" content="https://video.twimg.com/post.mp4">
                <meta name="twitter:title" content="Tweet">
                <meta property="og:description" content="Descrição">
            `);
            expect(result).toEqual({
                contentUrl: "https://video.twimg.com/post.mp4",
                title: "Tweet",
                description: "Descrição",
                contentType: "VIDEO",
            });
        });

        test("aceita imagem", () => {
            expect(
                parseTwitterHtml(
                    '<meta name="twitter:image" content="https://pbs.twimg.com/media/image.jpg">',
                ).contentType,
            ).toBe("IMAGE");
        });
    });

    test.each([
        ["reddit", REDDIT_HTML, "VIDEO"],
        ["tiktok", TIKTOK_HTML, "VIDEO"],
        [
            "twitter",
            '<meta property="og:image" content="https://pbs.twimg.com/media/image.jpg">',
            "IMAGE",
        ],
    ] as const)("despacha parser de %s", (platform, html, contentType) => {
        expect(parseHtml(platform, html).contentType).toBe(contentType);
    });
});
