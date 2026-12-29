import { describe, expect, test } from "bun:test";
import { importPost } from "@/services/external-post/importer";
import { SafeFetchError } from "@/services/external-post/safeFetchExternal";

const LINK = "https://www.instagram.com/reel/VIDEO000001/";
const OG = "https://www.oginstagram.com/p/VIDEO000001/";
const UU = "https://www.uuinstagram.com/p/VIDEO000001/";
const ZZ = "https://www.zzinstagram.com/p/VIDEO000001/";
const VIDEO = "https://any-cdn.test/video";
const BROKEN = "https://any-cdn.test/broken";
const COVER = "https://any-cdn.test/cover";
const MP4_HEADER = "\0\0\0\x20ftypisom";

const videoTag = (url: string) => `<meta property="og:video" content="${url}">`;
const imageTag = (url: string) => `<meta property="og:image" content="${url}">`;

const fakeFetcher = (pages: Record<string, string | SafeFetchError>, calls: string[] = []) =>
    (async (url: string, options: { hostPolicy: unknown }) => {
        expect(options.hostPolicy).toEqual({ mode: "public-only", blockedHosts: ["instagram.com"] });
        calls.push(url);
        const media: Record<string, string> = { [VIDEO]: "video/mp4", [BROKEN]: "video/mp4", [COVER]: "image/jpeg" };
        const page = pages[url] ?? (media[url] ? MP4_HEADER : new SafeFetchError("upstream_fetch_failed"));
        if (page instanceof SafeFetchError) throw page;
        return {
            body: Buffer.from(page),
            contentType: media[url] ?? "text/html",
            contentDisposition: null,
            finalUrl: new URL(url),
        };
    }) as never;

const importLink = (pages: Record<string, string | SafeFetchError>, calls?: string[]) =>
    importPost(LINK, "instagram", 1000, fakeFetcher(pages, calls));

describe("importPost", () => {
    test("usa só o primeiro proxy quando ele funciona", async () => {
        const calls: string[] = [];
        const { media, sourceHost } = await importLink({ [OG]: videoTag(VIDEO) }, calls);

        expect(media.contentType).toBe("video/mp4");
        expect(sourceHost).toBe("www.oginstagram.com");
        expect(calls).toEqual([OG, VIDEO]);
    });

    test("passa para a próxima fonte quando uma falha em qualquer etapa", async () => {
        const { media, sourceHost } = await importLink({
            [OG]: new SafeFetchError("timeout"),
            [ZZ]: videoTag(COVER),
            [UU]: videoTag(VIDEO),
        });

        expect(media.contentType).toBe("video/mp4");
        expect(sourceHost).toBe("www.uuinstagram.com");
    });

    test("importa a foto quando a fonte identifica imagens corretamente", async () => {
        const { media, sourceHost } = await importLink({ [OG]: imageTag(COVER) });
        expect(media.contentType).toBe("image/jpeg");
        expect(sourceHost).toBe("www.oginstagram.com");
    });

    test("nunca importa a capa no lugar do vídeo", async () => {
        const covers = { [OG]: videoTag(COVER), [UU]: videoTag(COVER), [ZZ]: imageTag(COVER) };
        await expect(importLink(covers)).rejects.toThrow();
    });

    test("rejeita arquivo inválido servido como mp4", async () => {
        const pages = { [OG]: videoTag(VIDEO), [VIDEO]: "BBBBBBBBBBBBBBBBBBBB" };
        await expect(importLink(pages)).rejects.toThrow();
    });

    test.each([
        [VIDEO, "www.tikwm.com"],
        [BROKEN, "hq.tnktok.com"],
    ])("troca de fonte quando o proxy do TikTok entrega um mp4 inválido: %s", async (tikwmVideo, expectedHost) => {
        const link = "https://www.tiktok.com/@example.user/video/1234567890123456789";
        const pages = {
            [link.replace("www.tiktok", "www.tnktok")]: videoTag(BROKEN),
            [BROKEN]: "BBBBBBBBBBBBBBBBBBBB",
            [`https://www.tikwm.com/api/?url=${encodeURIComponent(link)}`]: JSON.stringify({ data: { play: tikwmVideo } }),
            [link.replace("www.tiktok", "hq.tnktok")]: videoTag(VIDEO),
        };

        const { sourceHost } = await importPost(link, "tiktok", 1000, fakeFetcher(pages));
        expect(sourceHost).toBe(expectedHost);
    });

    test("tenta o TikWM de novo quando ele limita as requisições", async () => {
        const link = "https://www.tiktok.com/@example.user/video/1234567890123456789";
        const tikwmUrl = `https://www.tikwm.com/api/?url=${encodeURIComponent(link)}`;
        const calls: string[] = [];
        const pages = {
            get [tikwmUrl]() {
                const isFirstCall = calls.filter((url) => url === tikwmUrl).length === 1;
                return isFirstCall
                    ? JSON.stringify({ code: -1, msg: "Free Api Limit: 1 request/second." })
                    : JSON.stringify({ code: 0, data: { play: VIDEO } });
            },
        };

        const { sourceHost } = await importPost(link, "tiktok", 1000, fakeFetcher(pages, calls));
        expect(sourceHost).toBe("www.tikwm.com");
        expect(calls.filter((url) => url === tikwmUrl)).toHaveLength(2);
    });

    test("tenta uma versão menor e só então informa que o arquivo é grande demais", async () => {
        const large = "https://any-cdn.test/large";
        const pages = {
            [OG]: videoTag(large),
            [large]: new SafeFetchError("body_too_large"),
        };

        expect((await importLink({ ...pages, [ZZ]: videoTag(VIDEO) })).sourceHost).toBe("www.zzinstagram.com");
        await expect(importLink(pages)).rejects.toMatchObject({ stage: "download", isTooLarge: true });
    });

    test("informa a etapa da primeira falha quando nenhuma fonte funciona", async () => {
        await expect(importLink({ [OG]: "<html>not found</html>" })).rejects.toMatchObject({ stage: "parse" });
        await expect(importLink({})).rejects.toMatchObject({ stage: "resolve" });
    });
});
