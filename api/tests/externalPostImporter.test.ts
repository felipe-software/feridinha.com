import { describe, expect, test } from "bun:test";
import { importPost } from "@/services/external-post/importer";
import { SafeFetchError } from "@/services/external-post/safeFetchExternal";
import { instagramPageHtml } from "./externalPostFixtures";

const LINK = "https://www.instagram.com/reel/VIDEO000001/";
const INSTAGRAM = "https://www.instagram.com/p/VIDEO000001/";
const OG = "https://www.oginstagram.com/p/VIDEO000001/";
const UU = "https://www.uuinstagram.com/p/VIDEO000001/";
const ZZ = "https://www.zzinstagram.com/p/VIDEO000001/";
const VIDEO = "https://any-cdn.test/video";
const COVER = "https://any-cdn.test/cover";
const MP4_HEADER = "\0\0\0\x20ftypisom";

const videoTag = (url: string) => `<meta property="og:video" content="${url}">`;
const imageTag = (url: string) => `<meta property="og:image" content="${url}">`;

const fakeFetcher = (
    pages: Record<string, string | SafeFetchError>,
    calls: string[] = [],
    redirects: Record<string, string> = {},
) =>
    (async (url: string, options: { hostPolicy: unknown }) => {
        expect(options.hostPolicy).toEqual({ mode: "public-only" });
        calls.push(url);
        const media: Record<string, string> = { [VIDEO]: "video/mp4", [COVER]: "image/jpeg" };
        const page = pages[url] ?? (media[url] ? MP4_HEADER : new SafeFetchError("upstream_fetch_failed"));
        if (page instanceof SafeFetchError) throw page;
        return {
            body: Buffer.from(page),
            contentType: media[url] ?? "text/html",
            contentDisposition: null,
            finalUrl: new URL(redirects[url] ?? url),
        };
    }) as never;

const importLink = (pages: Record<string, string | SafeFetchError>, calls?: string[]) =>
    importPost(LINK, "instagram", 1000, fakeFetcher(pages, calls));

describe("importPost", () => {
    test("importa direto do Instagram sem consultar os proxies", async () => {
        const calls: string[] = [];
        const page = instagramPageHtml({ video_versions: [{ url: VIDEO }] });
        const { media, sourceHost } = await importLink({ [INSTAGRAM]: page }, calls);

        expect(media.contentType).toBe("video/mp4");
        expect(sourceHost).toBe("www.instagram.com");
        expect(calls).toEqual([INSTAGRAM, VIDEO]);
    });

    test("passa para a próxima fonte quando uma falha em qualquer etapa", async () => {
        const { media, sourceHost } = await importLink({
            [INSTAGRAM]: "<html>login</html>",
            [OG]: new SafeFetchError("timeout"),
            [UU]: videoTag(COVER),
            [ZZ]: videoTag(VIDEO),
        });

        expect(media.contentType).toBe("video/mp4");
        expect(sourceHost).toBe("www.zzinstagram.com");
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

    test("segue o link de compartilhamento até o post", async () => {
        const share = "https://www.instagram.com/share/reel/SHARE_CODE/";
        const calls: string[] = [];
        const page = instagramPageHtml({ video_versions: [{ url: VIDEO }] });
        const pages = { [share]: page, [INSTAGRAM]: page };

        await importPost(share, "instagram", 1000, fakeFetcher(pages, calls, { [share]: `${LINK}?igsh=test` }));
        expect(calls).toEqual([share, INSTAGRAM, VIDEO]);
        await expect(importPost(share, "instagram", 1000, fakeFetcher(pages))).rejects.toMatchObject({ stage: "parse" });
    });

    test("rejeita arquivo inválido servido como mp4", async () => {
        const pages = { [OG]: videoTag(VIDEO), [VIDEO]: "BBBBBBBBBBBBBBBBBBBB" };
        await expect(importLink(pages)).rejects.toThrow();
    });

    test("tenta uma versão menor e só então informa que o arquivo é grande demais", async () => {
        const large = "https://any-cdn.test/large";
        const pages = {
            [INSTAGRAM]: instagramPageHtml({ video_versions: [{ url: large }] }),
            [large]: new SafeFetchError("body_too_large"),
        };

        expect((await importLink({ ...pages, [OG]: videoTag(VIDEO) })).sourceHost).toBe("www.oginstagram.com");
        await expect(importLink(pages)).rejects.toMatchObject({ stage: "download", isTooLarge: true });
    });

    test("informa a etapa da primeira falha quando nenhuma fonte funciona", async () => {
        await expect(importLink({ [INSTAGRAM]: "<html>login</html>" })).rejects.toMatchObject({ stage: "parse" });
        await expect(importLink({})).rejects.toMatchObject({ stage: "resolve" });
    });
});
