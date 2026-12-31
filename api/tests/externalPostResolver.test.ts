import { describe, expect, test } from "bun:test";
import { detectPlatform, getExternalSources, toProxyUrl } from "@/services/external-post/resolver";

const INSTAGRAM_STORY_URL = "https://www.instagram.com/stories/story.user/1234567890123456789/";

describe("externalPostResolver", () => {
    test.each([
        ["https://www.reddit.com/r/example/comments/abc123/example_post/", "reddit"],
        ["https://www.instagram.com/reels/REEL0000001/", "instagram"],
        ["https://www.tiktok.com/@example.user/video/1234567890123456789", "tiktok"],
        ["https://x.com/example/status/123", "twitter"],
    ] as const)("detects %s", (url, platform) => {
        expect(detectPlatform(url)).toBe(platform);
    });

    test.each([
        INSTAGRAM_STORY_URL,
        "https://instagram.com/stories/user_name/1234567890123456789/",
        "https://instagram.com/stories/user.name/1234567890123456789/?utm_source=test",
    ])("detecta Story específico do Instagram: %s", (url) => {
        expect(detectPlatform(url)).toBe("instagram");
    });

    test.each([
        "https://instagram.com/stories/user.name/",
        "https://instagram.com/stories/user.name/not-numeric/",
        "https://instagram.com/stories/user-name/1234567890123456789/",
        "https://instagram.com.evil.test/stories/user/1234567890123456789/",
    ])("rejeita Story inválido ou origem semelhante: %s", (url) => {
        expect(detectPlatform(url)).toBeNull();
    });

    test.each([
        "https://www.instagram.com/p/ABC_12-3/?igsh=test",
        "https://www.instagram.com/reel/ABC_12-3",
        "https://www.instagram.com/reels/ABC_12-3/",
        "https://www.instagram.com/tv/ABC_12-3/",
        "https://m.instagram.com/p/ABC_12-3/",
        "https://www.instagram.com/user.name/reel/ABC_12-3/",
    ])("busca o post só nos proxies: %s", (url) => {
        expect(detectPlatform(url)).toBe("instagram");
        expect(getExternalSources(url, "instagram").map((source) => source.url)).toEqual([
            "https://www.oginstagram.com/p/ABC_12-3/",
            "https://www.zzinstagram.com/p/ABC_12-3/",
            "https://www.uuinstagram.com/p/ABC_12-3/",
        ]);
    });

    test("pede aos proxies do Instagram o item escolhido do carrossel", () => {
        const getUrls = (query: string) =>
            getExternalSources(`https://www.instagram.com/p/ABC_12-3/?${query}`, "instagram").map(({ url }) => url);

        expect(getUrls("igsh=test&img_index=2")).toEqual([
            "https://www.oginstagram.com/p/ABC_12-3/?img_index=2",
            "https://www.zzinstagram.com/p/ABC_12-3/?img_index=2",
            "https://www.uuinstagram.com/p/ABC_12-3/?img_index=2",
        ]);
        expect(getUrls("img_index=2/../x")[0]).toBe("https://www.oginstagram.com/p/ABC_12-3/");
    });

    test("mantém o caminho do Story nos proxies", () => {
        expect(getExternalSources(INSTAGRAM_STORY_URL, "instagram").map((source) => source.url)).toEqual([
            "https://www.oginstagram.com/stories/story.user/1234567890123456789/",
            "https://www.zzinstagram.com/stories/story.user/1234567890123456789/",
            "https://www.uuinstagram.com/stories/story.user/1234567890123456789/",
        ]);
    });

    test.each([
        ["https://www.instagram.com/share/reel/CODE_1/", "instagram", "https://www.oginstagram.com/share/reel/CODE_1/"],
        ["https://www.instagram.com/share/CODE_1", "instagram", "https://www.oginstagram.com/share/CODE_1"],
        ["https://vm.tiktok.com/CODE1/", "tiktok", "https://www.tnktok.com/CODE1/"],
        ["https://vt.tiktok.com/CODE1/", "tiktok", "https://www.tnktok.com/CODE1/"],
        ["https://www.tiktok.com/t/CODE1/", "tiktok", "https://www.tnktok.com/t/CODE1/"],
        ["https://www.reddit.com/r/example/s/CODE1", "reddit", "https://vxreddit.com/r/example/s/CODE1"],
    ] as const)("manda o link curto para o proxy: %s", (url, platform, proxyUrl) => {
        expect(detectPlatform(url)).toBe(platform);
        expect(getExternalSources(url, platform)[0].url).toBe(proxyUrl);
    });

    test("rejeita página de áudio do Instagram", () => {
        expect(detectPlatform("https://www.instagram.com/reels/audio/123456/")).toBeNull();
    });

    test("converte URL para o proxy e preserva caminho/query", () => {
        expect(toProxyUrl("https://www.reddit.com/r/test?x=1", "https://vxreddit.com")).toBe(
            "https://vxreddit.com/r/test?x=1",
        );
    });
});
