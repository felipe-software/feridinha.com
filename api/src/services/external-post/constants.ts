import env from "@/config/env";

export const externalPostRegexes = {
    reddit: /https?:\/\/(?:www\.)?(?:vx)?reddit\.com\/r\/[\w]+\/(?:comments|s)\/[\w]+/i,
    instagram:
        /https?:\/\/(?:www\.|m\.)?(?:zz|uu)?instagram\.com\/(?:(?:(?!share\/)[\w.]+\/)?(?:reels?|p|tv)\/(?!audio\/)(?<shortcode>[\w-]+)|share\/(?:\w+\/)?[\w-]+|stories\/[\w.]+\/\d+)(?:[/?#]|$)/i,
    tiktok: /https?:\/\/(?:(?:www\.)?(?:ti|tn)ktok\.com\/(?:@[\w.]+\/video\/\d+|t\/\w+)|v[mt]\.tiktok\.com\/\w+)/i,
    twitter: /https?:\/\/(?:www\.)?(?:twitter|x)\.com\/\w+\/status\/\d+/i,
} as const;

export type ExternalPlatform = keyof typeof externalPostRegexes;

export const PROXY_DOMAINS = {
    reddit: env.MURAL_VXREDDIT_URL,
    tiktok: "https://www.tnktok.com",
    twitter: "https://vxtwitter.com",
} as const;

export const TIKWM_API_URL = "https://www.tikwm.com/api/";
export const TIKTOK_HEVC_PROXY = "https://hq.tnktok.com";

export const INSTAGRAM_PROXIES = [
    { domain: "https://www.oginstagram.com", labelsImagesCorrectly: true },
    { domain: "https://www.zzinstagram.com", labelsImagesCorrectly: false },
    { domain: "https://www.uuinstagram.com", labelsImagesCorrectly: false },
] as const;

export const EXTERNAL_HOST_POLICY = { mode: "public-only", blockedHosts: ["instagram.com"] } as const;

export const PROXY_HEADERS = {
    "User-Agent": "Mozilla/5.0 (compatible; Discordbot/2.0; +https://discordapp.com)",
};
