import { getInstagramLink, getRedditLink, getTikTokLink, getTweetLink } from "@extension/links"
import type { Network } from "@/history/types"

const PARSERS: Record<string, (path: string) => string | null> = {
    "x.com": getTweetLink,
    "twitter.com": getTweetLink,
    "instagram.com": getInstagramLink,
    "tiktok.com": getTikTokLink,
    "reddit.com": getRedditLink,
}

const NETWORKS: Record<string, Network> = {
    "x.com": "TWITTER",
    "instagram.com": "INSTAGRAM",
    "tiktok.com": "TIKTOK",
    "reddit.com": "REDDIT",
}

const REDIRECTING_LINK =
    /^https?:\/\/(?:(?:vm|vt)\.tiktok\.com\/|(?:www\.|m\.)?tiktok\.com\/t\/|(?:www\.)?reddit\.com\/(?:r|u|user)\/[\w-]+\/s\/|redd\.it\/|(?:www\.)?instagram\.com\/share\/)/i

const getDomain = (hostname: string) => hostname.split(".").slice(-2).join(".")

export const getNetwork = (link: string) => NETWORKS[getDomain(new URL(link).hostname)]

const parsePostLink = (link: string) => {
    const { hostname, pathname } = new URL(link)
    const path = pathname.replace("/@/", "/@_/").replace(/^\/comments\//, "/r/all/comments/")
    return PARSERS[getDomain(hostname)]?.(path) ?? null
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
