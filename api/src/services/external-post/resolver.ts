import {
    ExternalPlatform,
    externalPostRegexes,
    INSTAGRAM_PROXIES,
    PROXY_DOMAINS,
    PROXY_HEADERS,
    TIKTOK_HEVC_PROXY,
    TIKWM_API_URL,
} from "@/services/external-post/constants";
import { parseHtml, parseInstagramHtml, parseTikwmJson } from "@/services/external-post/parser";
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

const getMediaIndex = (link: string) => {
    const index = new URL(link).searchParams.get("img_index") ?? "";
    return /^[1-9]\d?$/.test(index) ? Number(index) : undefined;
};

const isImage = (media: ExternalMediaDownload) => media.contentType.startsWith("image/");

const isImageLabeledAsVideo: ExternalSource["isVideoCover"] = (parsed, media) =>
    parsed.contentType === "VIDEO" && isImage(media);

function getInstagramSources(link: string): ExternalSource[] {
    const shortcode = link.match(externalPostRegexes.instagram)?.groups?.shortcode;
    const mediaIndex = getMediaIndex(link);
    const query = mediaIndex ? `?img_index=${mediaIndex}` : "";
    const instagramUrl = shortcode ? `https://www.instagram.com/p/${shortcode}/${query}` : link;

    return INSTAGRAM_PROXIES.map(({ domain, labelsImagesCorrectly }): ExternalSource => ({
        url: toProxyUrl(instagramUrl, domain),
        headers: PROXY_HEADERS,
        timeoutMs: INSTAGRAM_TIMEOUT_MS,
        parse: (html) => parseInstagramHtml(html, domain),
        isVideoCover: labelsImagesCorrectly ? isImageLabeledAsVideo : (_parsed, media) => isImage(media),
    }));
}

const getTikwmSource = (link: string): ExternalSource => ({
    url: `${TIKWM_API_URL}?${new URLSearchParams({ url: link })}`,
    headers: {},
    parse: parseTikwmJson,
    isVideoCover: () => false,
});

export function getExternalSources(link: string, platform: ExternalPlatform): ExternalSource[] {
    if (platform === "instagram") return getInstagramSources(link);

    const getProxySource = (domain: string): ExternalSource => ({
        url: toProxyUrl(link, domain),
        headers: PROXY_HEADERS,
        trustedPrivateHosts: platform === "reddit" ? [new URL(PROXY_DOMAINS.reddit).hostname] : undefined,
        parse: (html) => parseHtml(platform, html, getMediaIndex(link)),
        isVideoCover: () => false,
    });
    const proxySource = getProxySource(PROXY_DOMAINS[platform]);
    return platform === "tiktok" ? [proxySource, getTikwmSource(link), getProxySource(TIKTOK_HEVC_PROXY)] : [proxySource];
}

export function detectPlatform(url: string): ExternalPlatform | null {
    if (externalPostRegexes.reddit.test(url)) return "reddit";
    if (externalPostRegexes.instagram.test(url)) return "instagram";
    if (externalPostRegexes.tiktok.test(url)) return "tiktok";
    if (externalPostRegexes.twitter.test(url)) return "twitter";
    return null;
}
