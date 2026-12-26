import {
    ExternalPlatform,
    externalPostRegexes,
    INSTAGRAM_PAGE_HEADERS,
    INSTAGRAM_PROXIES,
    PROXY_DOMAINS,
    PROXY_HEADERS,
} from "@/services/external-post/constants";
import { parseHtml, parseInstagramHtml, parseInstagramPage } from "@/services/external-post/parser";
import type { ExternalMediaDownload } from "@/services/external-post/uploader";
import type { InstagramParsed } from "@/validations/externalPostParsed";

const INSTAGRAM_TIMEOUT_MS = 8_000;

export interface ExternalSource {
    url: string;
    headers: Record<string, string>;
    timeoutMs?: number;
    trustedPrivateHosts?: string[];
    parse: (html: string) => InstagramParsed;
    isVideoCover: (parsed: InstagramParsed, media: ExternalMediaDownload) => boolean;
}

export function toProxyUrl(url: string, proxyBase: string): string {
    const parsed = new URL(url);
    const proxy = new URL(proxyBase);
    parsed.protocol = proxy.protocol;
    parsed.host = proxy.host;
    return parsed.toString();
}

const isImage = (media: ExternalMediaDownload) => media.contentType.startsWith("image/");

const isImageLabeledAsVideo: ExternalSource["isVideoCover"] = (parsed, media) =>
    parsed.contentType === "VIDEO" && isImage(media);

function getInstagramSources(link: string): ExternalSource[] {
    const shortcode = link.match(externalPostRegexes.instagram)?.groups?.shortcode;
    const instagramUrl = shortcode ? `https://www.instagram.com/p/${shortcode}/` : link;

    const proxies = INSTAGRAM_PROXIES.map(({ domain, labelsImagesCorrectly }): ExternalSource => ({
        url: toProxyUrl(instagramUrl, domain),
        headers: PROXY_HEADERS,
        timeoutMs: INSTAGRAM_TIMEOUT_MS,
        parse: (html) => parseInstagramHtml(html, domain),
        isVideoCover: labelsImagesCorrectly ? isImageLabeledAsVideo : (_parsed, media) => isImage(media),
    }));
    if (!shortcode) return proxies;

    const instagram: ExternalSource = {
        url: instagramUrl,
        headers: INSTAGRAM_PAGE_HEADERS,
        timeoutMs: INSTAGRAM_TIMEOUT_MS,
        parse: parseInstagramPage,
        isVideoCover: isImageLabeledAsVideo,
    };
    return [instagram, ...proxies];
}

export function getExternalSources(link: string, platform: ExternalPlatform): ExternalSource[] {
    if (platform === "instagram") return getInstagramSources(link);

    return [
        {
            url: toProxyUrl(link, PROXY_DOMAINS[platform]),
            headers: PROXY_HEADERS,
            trustedPrivateHosts: platform === "reddit" ? [new URL(PROXY_DOMAINS.reddit).hostname] : undefined,
            parse: (html) => parseHtml(platform, html),
            isVideoCover: () => false,
        },
    ];
}

export function detectPlatform(url: string): ExternalPlatform | null {
    if (externalPostRegexes.reddit.test(url)) return "reddit";
    if (externalPostRegexes.instagram.test(url)) return "instagram";
    if (externalPostRegexes.tiktok.test(url)) return "tiktok";
    if (externalPostRegexes.twitter.test(url)) return "twitter";
    return null;
}
