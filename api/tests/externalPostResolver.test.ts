import { describe, expect, test } from "bun:test";
import { PROXY_HOSTS } from "@/services/external-post/constants";
import { externalPostParser } from "@/services/external-post/parser";
import { externalPostResolver, fetchHtml, toProxyUrl } from "@/services/external-post/resolver";
import { SafeFetchError } from "@/services/external-post/safeFetchExternal";
import { INSTAGRAM_HTML, REDDIT_HTML, TIKTOK_HTML } from "./externalPostFixtures";

const TEST_URLS = {
    reddit: "https://www.reddit.com/r/example/comments/abc123/example_post/",
    instagram: "https://www.instagram.com/reels/REEL0000001/",
    tiktok: "https://www.tiktok.com/@example.user/video/1234567890123456789",
};

const SAVED_HTML = { reddit: REDDIT_HTML, instagram: INSTAGRAM_HTML, tiktok: TIKTOK_HTML };

const INSTAGRAM_STORY_URL = "https://www.instagram.com/stories/story.user/1234567890123456789/";

describe("externalPostResolver platform detection", () => {
    test.each([
        [TEST_URLS.reddit, "reddit"],
        [TEST_URLS.instagram, "instagram"],
        [TEST_URLS.tiktok, "tiktok"],
        ["https://x.com/example/status/123", "twitter"],
    ] as const)("detects %s", (url, platform) => {
        expect(externalPostResolver.detectPlatform(url)).toBe(platform);
    });

    test.each([
        INSTAGRAM_STORY_URL,
        "https://instagram.com/stories/user_name/1234567890123456789/",
        "https://instagram.com/stories/user.name/1234567890123456789/?utm_source=test",
    ])("detecta Story específico do Instagram: %s", (url) => {
        expect(externalPostResolver.detectPlatform(url)).toBe("instagram");
    });

    test.each([
        "https://instagram.com/stories/user.name/",
        "https://instagram.com/stories/user.name/not-numeric/",
        "https://instagram.com/stories/user-name/1234567890123456789/",
        "https://instagram.com.evil.test/stories/user/1234567890123456789/",
    ])("rejeita Story inválido ou origem semelhante: %s", (url) => {
        expect(externalPostResolver.detectPlatform(url)).toBeNull();
    });

    test("rejects unsupported origins before fetching", async () => {
        await expect(externalPostResolver.resolveHtml("https://example.com/post/1")).rejects.toThrow(
            "Unsupported external post URL",
        );
    });

    test("converte URL para o proxy e preserva caminho/query", () => {
        const result = new URL(toProxyUrl("https://www.reddit.com/r/test?x=1", "reddit"));
        expect(result.pathname).toBe("/r/test");
        expect(result.searchParams.get("x")).toBe("1");
        expect(result.hostname).not.toBe("www.reddit.com");
        expect(toProxyUrl("not a url", "reddit")).toBe("not a url");
    });

    test.each([
        "https://www.instagram.com/p/ABC123/?utm_source=test#media",
        "https://www.instagram.com/reel/ABC123/?utm_source=test#media",
        "https://www.instagram.com/reels/ABC123/?utm_source=test#media",
        `${INSTAGRAM_STORY_URL}?utm_source=test#media`,
    ])("converte todo link do Instagram para uuinstagram: %s", (url) => {
        const original = new URL(url);
        const result = new URL(toProxyUrl(url, "instagram"));

        expect(result.hostname).toBe("www.uuinstagram.com");
        expect(result.pathname).toBe(original.pathname);
        expect(result.search).toBe(original.search);
        expect(result.hash).toBe(original.hash);
    });

    test("fetchHtml aplica headers/limite da plataforma e decodifica UTF-8", async () => {
        const fakeFetch = async (_url: string, options: { maxBytes: number; headers?: Record<string, string> }) => {
            expect(options.maxBytes).toBe(5 * 1024 * 1024);
            expect(options.headers?.["User-Agent"]).toBeTruthy();
            return {
                body: Buffer.from("olá"),
                contentType: "text/html",
                finalUrl: new URL("https://example.com"),
            };
        };
        expect(await fetchHtml("https://vxreddit.com/post", "reddit", fakeFetch as never)).toBe("olá");
    });

    test.each([
        ["instagram", "every-hop"],
        ["reddit", "every-hop"],
        ["tiktok", "every-hop"],
        ["twitter", "every-hop"],
    ] as const)("fetchHtml usa política correta para %s", async (source, mode) => {
        const fakeFetch = async (
            _url: string,
            options: { hostPolicy: { mode: string; hosts: readonly string[] } },
        ) => {
            expect(options.hostPolicy).toEqual({ mode, hosts: PROXY_HOSTS[source] });
            return {
                body: Buffer.from("<html></html>"),
                contentType: "text/html",
                finalUrl: new URL(`https://${PROXY_HOSTS[source][0]}`),
            };
        };

        await expect(fetchHtml(`https://${PROXY_HOSTS[source][0]}/post`, source, fakeFetch as never)).resolves.toBe(
            "<html></html>",
        );
    });

    test.each(Object.entries(TEST_URLS) as Array<[keyof typeof TEST_URLS, string]>)(
        "resolve %s com HTML salvo, sem acessar a rede",
        async (platform, url) => {
            const calls: string[] = [];
            const fakeFetch = async (target: string) => {
                calls.push(target);
                return {
                    body: Buffer.from(SAVED_HTML[platform]),
                    contentType: "text/html",
                    finalUrl: new URL(target),
                };
            };
            const direct = await externalPostResolver[
                platform === "reddit" ? "resolveReddit" : platform === "instagram" ? "resolveInstagram" : "resolveTiktok"
            ](url, fakeFetch as never);
            expect(direct).toBe(SAVED_HTML[platform]);
            expect(await externalPostResolver.resolveHtml(url, fakeFetch as never)).toBe(SAVED_HTML[platform]);
            expect(calls).toEqual([toProxyUrl(url, platform), toProxyUrl(url, platform)]);
            expect((await externalPostParser.parse(platform, direct))?.contentType).toBe("VIDEO");
        },
    );

    test("resolve Instagram usa oginstagram quando uuinstagram falha", async () => {
        const calls: string[] = [];
        const fakeFetch = async (target: string) => {
            calls.push(target);
            if (target.includes("uuinstagram.com")) throw new SafeFetchError("platform_host_not_allowed");
            return { body: Buffer.from(INSTAGRAM_HTML), contentType: "text/html", finalUrl: new URL(target) };
        };

        expect(await externalPostResolver.resolveHtml(TEST_URLS.instagram, fakeFetch as never)).toBe(INSTAGRAM_HTML);
        expect(calls).toEqual([
            "https://www.uuinstagram.com/reels/REEL0000001/",
            "https://www.oginstagram.com/reels/REEL0000001/",
        ]);
    });

    test("resolve Twitter usa o proxy correspondente", async () => {
        const fakeFetch = async (target: string) => ({
            body: Buffer.from("twitter"),
            contentType: "text/html",
            finalUrl: new URL(target),
        });
        expect(await externalPostResolver.resolveTwitter("https://x.com/user/status/1", fakeFetch as never)).toBe("twitter");
        expect(await externalPostResolver.resolveHtml("https://x.com/user/status/1", fakeFetch as never)).toBe("twitter");
    });
});
