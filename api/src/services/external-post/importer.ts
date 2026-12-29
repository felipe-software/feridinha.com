import logger from "@/config/logger";
import { EXTERNAL_HOST_POLICY, type ExternalPlatform } from "@/services/external-post/constants";
import { ExternalSource, getExternalSources } from "@/services/external-post/resolver";
import { SafeFetchError, safeFetchExternal } from "@/services/external-post/safeFetchExternal";
import { downloadExternalMedia, ExternalMediaDownload } from "@/services/external-post/uploader";
import { sleep, tryP } from "@/utils/promises";
import type { InstagramParsed } from "@/validations/externalPostParsed";

const MAX_HTML_BYTES = 5 * 1024 * 1024;
const MAX_MEDIA_BYTES = 100 * 1024 * 1024;
const MAX_RATE_LIMIT_RETRIES = 3;
const RATE_LIMIT_DELAY_MS = 1_000;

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

    get isRateLimited() {
        return this.cause instanceof SafeFetchError && this.cause.code === "rate_limited";
    }
}

export interface ImportedExternalPost {
    parsed: InstagramParsed;
    media: ExternalMediaDownload;
    sourceHost: string;
}

async function importFromSource(
    source: ExternalSource,
    maxBytes: number,
    fetcher: typeof safeFetchExternal,
): Promise<ImportedExternalPost> {
    let stage: ExternalImportStage = "resolve";
    try {
        const page = await fetcher(source.url, {
            hostPolicy: EXTERNAL_HOST_POLICY,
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

async function importWithRetry(
    source: ExternalSource,
    maxBytes: number,
    fetcher: typeof safeFetchExternal,
    retriesLeft = MAX_RATE_LIMIT_RETRIES,
): Promise<ImportedExternalPost> {
    const [error, imported] = await tryP(importFromSource(source, maxBytes, fetcher));
    if (imported) return imported;

    const canRetry = (error as ExternalImportError).isRateLimited && retriesLeft > 0;
    if (!canRetry) throw error;

    const jitterMs = Math.random() * RATE_LIMIT_DELAY_MS;
    await sleep(RATE_LIMIT_DELAY_MS + jitterMs);
    return importWithRetry(source, maxBytes, fetcher, retriesLeft - 1);
}

export async function importPost(
    link: string,
    platform: ExternalPlatform,
    maxBytes = MAX_MEDIA_BYTES,
    fetcher = safeFetchExternal,
): Promise<ImportedExternalPost> {
    const errors: ExternalImportError[] = [];

    for (const source of getExternalSources(link, platform)) {
        const [error, imported] = await tryP(importWithRetry(source, maxBytes, fetcher));
        if (imported) return imported;

        const { stage, cause } = error as ExternalImportError;
        logger.warn({ msg: "Fonte de importação falhou", source: source.url, stage, error: cause.message });
        errors.push(error as ExternalImportError);
    }

    throw errors.find((error) => error.isTooLarge) ?? errors[0];
}

export const externalPostImporter = { importPost };
