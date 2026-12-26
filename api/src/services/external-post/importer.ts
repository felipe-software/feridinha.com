import logger from "@/config/logger";
import {
    type ExternalPlatform,
    INSTAGRAM_PAGE_HEADERS,
    INSTAGRAM_SHARE_REGEX,
} from "@/services/external-post/constants";
import { detectPlatform, ExternalSource, getExternalSources } from "@/services/external-post/resolver";
import { SafeFetchError, safeFetchExternal } from "@/services/external-post/safeFetchExternal";
import { downloadExternalMedia, ExternalMediaDownload } from "@/services/external-post/uploader";
import { tryP } from "@/utils/promises";
import type { InstagramParsed } from "@/validations/externalPostParsed";

const MAX_HTML_BYTES = 5 * 1024 * 1024;
const MAX_MEDIA_BYTES = 100 * 1024 * 1024;

export type ExternalImportStage = "resolve" | "parse" | "download";

export class ExternalImportError extends Error {
    constructor(
        readonly stage: ExternalImportStage,
        readonly cause: Error,
    ) {
        super(cause.message);
        this.name = "ExternalImportError";
    }

    get isTooLarge() {
        return this.cause instanceof SafeFetchError && this.stage === "download" && this.cause.code === "body_too_large";
    }
}

export interface ImportedExternalPost {
    parsed: InstagramParsed;
    media: ExternalMediaDownload;
    sourceHost: string;
}

async function resolveShareLink(link: string, fetcher: typeof safeFetchExternal): Promise<string> {
    const [error, page] = await tryP(
        fetcher(link, {
            hostPolicy: { mode: "public-only" },
            maxBytes: MAX_HTML_BYTES,
            headers: INSTAGRAM_PAGE_HEADERS,
        }),
    );
    if (error) throw new ExternalImportError("resolve", error);

    const postUrl = page.finalUrl.toString();
    const isPost = detectPlatform(postUrl) === "instagram" && !INSTAGRAM_SHARE_REGEX.test(postUrl);
    if (!isPost) throw new ExternalImportError("parse", new Error("share_link_without_post"));
    return postUrl;
}

async function importFromSource(
    source: ExternalSource,
    maxBytes: number,
    fetcher: typeof safeFetchExternal,
): Promise<ImportedExternalPost> {
    let stage: ExternalImportStage = "resolve";
    try {
        const page = await fetcher(source.url, {
            hostPolicy: { mode: "public-only" },
            trustedPrivateHosts: source.trustedPrivateHosts,
            maxBytes: MAX_HTML_BYTES,
            headers: source.headers,
            timeoutMs: source.timeoutMs,
        });

        stage = "parse";
        const parsed = source.parse(page.body.toString("utf8"));

        stage = "download";
        const media = await downloadExternalMedia(parsed.contentUrl, maxBytes, fetcher);
        if (source.isVideoCover(parsed, media)) throw new SafeFetchError("video_unavailable");

        return { parsed, media, sourceHost: new URL(source.url).hostname };
    } catch (error) {
        throw new ExternalImportError(stage, error as Error);
    }
}

export async function importPost(
    link: string,
    platform: ExternalPlatform,
    maxBytes = MAX_MEDIA_BYTES,
    fetcher = safeFetchExternal,
): Promise<ImportedExternalPost> {
    const isShareLink = platform === "instagram" && INSTAGRAM_SHARE_REGEX.test(link);
    const postUrl = isShareLink ? await resolveShareLink(link, fetcher) : link;
    const errors: ExternalImportError[] = [];

    for (const source of getExternalSources(postUrl, platform)) {
        const [error, imported] = await tryP(importFromSource(source, maxBytes, fetcher));
        if (imported) return imported;

        const { stage, cause } = error as ExternalImportError;
        logger.warn({ msg: "Fonte de importação falhou", source: source.url, stage, error: cause.message });
        errors.push(error as ExternalImportError);
    }

    throw errors.find((error) => error.isTooLarge) ?? errors[0];
}

export const externalPostImporter = { importPost };
