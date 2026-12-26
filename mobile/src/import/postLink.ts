import { getInstagramLink, getRedditLink, getTikTokLink, getTweetLink } from "@extension/links"

const PARSERS: Record<string, (path: string) => string | null> = {
    "x.com": getTweetLink,
    "twitter.com": getTweetLink,
    "instagram.com": getInstagramLink,
    "tiktok.com": getTikTokLink,
    "reddit.com": getRedditLink,
}

const REDIRECTING_LINK =
    /^https?:\/\/(?:(?:vm|vt)\.tiktok\.com\/|(?:www\.|m\.)?tiktok\.com\/t\/|(?:www\.)?reddit\.com\/(?:r|u|user)\/[\w-]+\/s\/|redd\.it\/|(?:www\.)?instagram\.com\/share\/)/i

const parsePostLink = (link: string) => {
    const { hostname, pathname } = new URL(link)
    const domain = hostname.split(".").slice(-2).join(".")
    const path = pathname.replace("/@/", "/@_/").replace(/^\/comments\//, "/r/all/comments/")
    return PARSERS[domain]?.(path) ?? null
}

const followRedirects = async (link: string) => {
    const response = await fetch(link, { headers: { Accept: "text/html" } })
    return response.url
}

export const resolvePostLink = async (sharedText: string) => {
    const link = sharedText.match(/https?:\/\/[^\s"<>]+/i)?.[0]
    if (!link) return null
    return parsePostLink(REDIRECTING_LINK.test(link) ? await followRedirects(link) : link)
}
