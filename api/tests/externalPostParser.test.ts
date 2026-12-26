import { describe, expect, test } from "bun:test";
import { externalPostParser } from "@/services/external-post/parser";
import { INSTAGRAM_HTML, REDDIT_HTML, TIKTOK_HTML } from "./externalPostFixtures";

describe("externalPostParser", () => {
    describe("parseInstagramHtml", () => {
        test("extrai videoUrl, title e description", () => {
            const result = externalPostParser.parseInstagramHtml(INSTAGRAM_HTML);
            expect(result.contentUrl).toBe("https://instafix.zzinstagram.com/videos/REEL0000001/1");
            expect(result.title).toBe("@example_user");
            expect(result.description).toContain("Légende d'exemple");
        });

        test("normaliza URL relativa de vídeo de Story usando o proxy do Instagram", () => {
            const result = externalPostParser.parseInstagramHtml(`
                <meta name="twitter:title" content="@story.user">
                <meta property="og:video:secure_url" content="/videos/STORY000001/1">
                <meta property="og:image" content="/images/STORY000001/1.jpg">
            `);

            expect(result).toMatchObject({
                contentUrl: "https://www.uuinstagram.com/videos/STORY000001/1",
                contentType: "VIDEO",
                title: "@story.user",
            });
        });

        test("normaliza URL relativa de imagem de Story usando o proxy do Instagram", () => {
            const result = externalPostParser.parseInstagramHtml(
                '<meta property="og:image" content="/images/story-image.webp">',
            );

            expect(result).toEqual({
                contentUrl: "https://www.uuinstagram.com/images/story-image.webp",
                contentType: "IMAGE",
            });
        });

        test("decodifica entidades e usa só a primeira meta tag repetida", () => {
            const result = externalPostParser.parseInstagramHtml(`
                <META PROPERTY='og:video' content='https://cdn.example.com/v.mp4?a=1&amp;b=2'>
                <meta property="og:video" content="https://cdn.example.com/other.mp4">
                <meta property="og:title" content="">
                <meta name="twitter:title" content="Tom &amp; Jerry &#39;s">
            `);

            expect(result.contentUrl).toBe("https://cdn.example.com/v.mp4?a=1&b=2");
            expect(result.title).toBe("Tom & Jerry 's");
        });

        test("preserva URL absoluta de mídia", () => {
            const result = externalPostParser.parseInstagramHtml(
                '<meta property="og:video" content="https://cdn.example.com/video.mp4">',
            );

            expect(result.contentUrl).toBe("https://cdn.example.com/video.mp4");
        });
    });

    describe("parseTiktokHtml", () => {
        test("extrai videoUrl, title e description", () => {
            const result = externalPostParser.parseTiktokHtml(TIKTOK_HTML);
            expect(result.contentUrl).toBe("https://offload.tnktok.com/generate/video/1234567890123456789.mp4");
            expect(result.title).toBe("Usuário Exemplo (@example.user)");
            expect(result.description).toContain("Descrição de exemplo");
        });
    });

    describe("parseRedditHtml", () => {
        test("extrai videoUrl, title, subreddit e description", () => {
            const result = externalPostParser.parseRedditHtml(REDDIT_HTML);
            expect(result.contentUrl).toMatch(/^https:\/\//);
            expect(result.contentUrl).toContain("vxreddit.com");
            expect(result.title).toBe("Example post");
        });

        test("aceita imagem e fallback de subreddit no creator", () => {
            const result = externalPostParser.parseRedditHtml(`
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
            const result = externalPostParser.parseTwitterHtml(`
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
                externalPostParser.parseTwitterHtml(
                    '<meta name="twitter:image" content="https://pbs.twimg.com/media/image.jpg">',
                ).contentType,
            ).toBe("IMAGE");
        });
    });

    test.each([
        ["reddit", REDDIT_HTML, "VIDEO"],
        ["instagram", INSTAGRAM_HTML, "VIDEO"],
        ["tiktok", TIKTOK_HTML, "VIDEO"],
        [
            "twitter",
            '<meta property="og:image" content="https://pbs.twimg.com/media/image.jpg">',
            "IMAGE",
        ],
    ] as const)("despacha parser de %s", async (platform, html, contentType) => {
        const result = await externalPostParser.parse(platform, html);
        expect(result?.contentType).toBe(contentType);
    });

    test("retorna null para plataforma desconhecida em chamada defensiva", async () => {
        expect(await externalPostParser.parse("unknown" as never, "<html></html>")).toBeNull();
    });
});
