import logger from "@/config/logger";
import type { ExternalPlatform } from "@/services/external-post/constants";
import {
    instagramPageMediaSchema,
    instagramParsedSchema,
    redditParsedSchema,
    tiktokParsedSchema,
    twitterParsedSchema,
} from "@/validations/externalPostParsed";
import { MuralPostType } from "@prisma/client";
import { Parser } from "htmlparser2";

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

export function parseInstagramPage(html: string) {
    let post: unknown;
    for (const [, json] of html.matchAll(/<script\b[^>]*\bdata-sjs>(.+?)<\/script>/gs)) {
        if (!json.includes("xig_polaris_media")) continue;
        JSON.parse(json, (key, value) => {
            if (key === "if_not_gated_logged_out" && value) post = value;
            return value;
        });
    }

    const { carousel_media: carousel, user, caption, ...single } = instagramPageMediaSchema.parse(post);
    const { video_versions: videos, image_versions2: images } = carousel?.[0] ?? single;
    const videoUrl = videos?.[0]?.url;

    return instagramParsedSchema.parse({
        contentUrl: videoUrl ?? images?.candidates[0]?.url,
        title: user ? `@${user.username}` : undefined,
        description: caption?.text,
        contentType: videoUrl ? "VIDEO" : "IMAGE",
    });
}

export function parseInstagramHtml(html: string, baseUrl: string) {
    const normalizeInstagramMediaUrl = (url: string | undefined) => (url ? new URL(url, baseUrl).toString() : undefined);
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

export function parseHtml(platform: Exclude<ExternalPlatform, "instagram">, html: string) {
    switch (platform) {
        case "reddit":
            return parseRedditHtml(html);
        case "tiktok":
            return parseTiktokHtml(html);
        case "twitter":
            return parseTwitterHtml(html);
    }
}
