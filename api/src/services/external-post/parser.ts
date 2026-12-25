import logger from "@/config/logger";
import { PROXY_DOMAINS } from "@/services/external-post/constants";
import {
    instagramParsedSchema,
    redditParsedSchema,
    tiktokParsedSchema,
    twitterParsedSchema,
} from "@/validations/externalPostParsed";
import { MuralPostType } from "@prisma/client";
import { Parser } from "htmlparser2";
import z from "zod";

function parseMetaTags(html: string) {
    const metaTags = new Map<string, string>();
    const parser = new Parser({
        onopentag(name, attributes) {
            if (name !== "meta") return;
            for (const attribute of ["property", "name"]) {
                const key = `${attribute}:${attributes[attribute]}`;
                if (!metaTags.has(key)) metaTags.set(key, attributes.content ?? "");
            }
        },
    });
    parser.end(html);
    return metaTags;
}

function getMeta(metaTags: Map<string, string>, tag: string): string | undefined {
    const attribute = tag.startsWith("og:") ? "property" : "name";
    return metaTags.get(`${attribute}:${tag}`) || undefined;
}

function normalizeInstagramMediaUrl(url: string | undefined): string | undefined {
    if (!url) return undefined;
    return new URL(url, PROXY_DOMAINS.instagram).toString();
}

export function parseInstagramHtml(html: string) {
    const metaTags = parseMetaTags(html);
    const videoUrl = normalizeInstagramMediaUrl(
        getMeta(metaTags, "og:video:secure_url") ?? getMeta(metaTags, "og:video") ?? getMeta(metaTags, "twitter:player:stream"),
    );
    const imageUrl = normalizeInstagramMediaUrl(getMeta(metaTags, "og:image"));
    const title = getMeta(metaTags, "og:title") ?? getMeta(metaTags, "twitter:title");
    const description = getMeta(metaTags, "og:description");

    return instagramParsedSchema.parse({
        contentUrl: videoUrl ?? imageUrl,
        title: title ?? undefined,
        description: description ?? undefined,
        contentType: videoUrl ? "VIDEO" : "IMAGE",
    });
}

export function parseTiktokHtml(html: string) {
    const metaTags = parseMetaTags(html);
    const videoUrl = getMeta(metaTags, "og:video") ?? getMeta(metaTags, "twitter:player") ?? getMeta(metaTags, "twitter:player:stream");
    const title = getMeta(metaTags, "og:title") ?? getMeta(metaTags, "twitter:title");
    const description = getMeta(metaTags, "og:description");

    return tiktokParsedSchema.parse({
        contentUrl: videoUrl,
        description,
        title,
        contentType: "VIDEO",
    });
}

export function parseRedditHtml(html: string) {
    const metaTags = parseMetaTags(html);
    const videoUrl = getMeta(metaTags, "og:video:secure_url") ?? getMeta(metaTags, "og:video") ?? getMeta(metaTags, "twitter:player:stream");

    const imageUrl = getMeta(metaTags, "twitter:image");
    const title = getMeta(metaTags, "og:title") ?? getMeta(metaTags, "twitter:title");
    const description = getMeta(metaTags, "og:description");

    let subreddit: string | undefined;
    const ogUrl = getMeta(metaTags, "og:url");
    if (ogUrl) {
        const match = ogUrl.match(/reddit\.com\/(r\/[\w]+)/);
        if (match) subreddit = match[1];
    }
    const creator = getMeta(metaTags, "twitter:creator");
    if (!subreddit && creator) {
        const match = creator.match(/on\s+(r\/[\w]+)/);
        if (match) subreddit = match[1];
    }

    let contentType: MuralPostType | undefined = undefined;

    if (videoUrl) {
        contentType = "VIDEO";
    } else if (imageUrl) {
        contentType = "IMAGE";
    }

    logger.info({ msg: "[external-post/parser](REDDIT) Resultado parser", contentUrl: videoUrl ?? imageUrl });

    const result = {
        title,
        description: description ?? undefined,
        contentUrl: videoUrl ?? imageUrl,
        contentType,
    };

    return redditParsedSchema.parse(result);
}

export function parseTwitterHtml(html: string) {
    const metaTags = parseMetaTags(html);
    const videoUrl = getMeta(metaTags, "og:video:secure_url") ?? getMeta(metaTags, "og:video") ?? getMeta(metaTags, "twitter:player:stream");
    const imageUrl = getMeta(metaTags, "og:image") ?? getMeta(metaTags, "twitter:image");
    const title = getMeta(metaTags, "og:title") ?? getMeta(metaTags, "twitter:title");
    const description = getMeta(metaTags, "og:description");

    return twitterParsedSchema.parse({
        contentUrl: videoUrl ?? imageUrl,
        title: title ?? undefined,
        description: description ?? undefined,
        contentType: videoUrl ? "VIDEO" : "IMAGE",
    });
}

export const parse = async (
    platform: keyof typeof PROXY_DOMAINS,
    html: string,
): Promise<z.infer<typeof redditParsedSchema> | null> => {
    switch (platform) {
        case "reddit":
            return parseRedditHtml(html);
        case "instagram":
            return parseInstagramHtml(html);
        case "tiktok":
            return parseTiktokHtml(html);
        case "twitter":
            return parseTwitterHtml(html);
    }

    return null;
};

export const externalPostParser = {
    parseInstagramHtml,
    parseTiktokHtml,
    parseRedditHtml,
    parseTwitterHtml,
    parse,
};
