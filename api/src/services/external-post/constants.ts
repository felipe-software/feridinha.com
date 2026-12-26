import env from "@/config/env";

export const externalPostRegexes = {
    reddit: /https?:\/\/(?:www\.)?(?:vx)?reddit\.com\/r\/[\w]+\/comments\/[\w]+/i,
    instagram:
        /https?:\/\/(?:www\.|m\.)?(?:zz|uu)?instagram\.com\/(?:(?:(?!share\/)[\w.]+\/)?(?:reels?|p|tv)\/(?!audio\/)(?<shortcode>[\w-]+)|share\/(?:\w+\/)?[\w-]+|stories\/[\w.]+\/\d+)(?:[/?#]|$)/i,
    tiktok: /https?:\/\/(?:www\.)?(?:ti|tn)ktok\.com\/@[\w.]+\/video\/\d+/i,
    twitter: /https?:\/\/(?:www\.)?(?:twitter|x)\.com\/\w+\/status\/\d+/i,
} as const;

export const INSTAGRAM_SHARE_REGEX = /instagram\.com\/share\//i;

export type ExternalPlatform = keyof typeof externalPostRegexes;

export const PROXY_DOMAINS = {
    reddit: env.MURAL_VXREDDIT_URL,
    tiktok: "https://www.tnktok.com",
    twitter: "https://vxtwitter.com",
} as const;

export const INSTAGRAM_PROXIES = [
    { domain: "https://www.oginstagram.com", labelsImagesCorrectly: true },
    { domain: "https://www.uuinstagram.com", labelsImagesCorrectly: false },
    { domain: "https://www.zzinstagram.com", labelsImagesCorrectly: false },
] as const;

export const PROXY_HEADERS = {
    "User-Agent": "Mozilla/5.0 (compatible; Discordbot/2.0; +https://discordapp.com)",
};

export const INSTAGRAM_PAGE_HEADERS = {
    "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36",
    Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "Accept-Language": "en-US,en;q=0.5",
    "Sec-Fetch-Mode": "navigate",
};
