import { SITES, type Site, type SiteId } from "@/utils/config"

type StoredSession = { site?: SiteId; token?: string }

export const getSession = async () => {
    const { site = "feridinha", token } = await browser.storage.local.get<StoredSession>(["site", "token"])
    return { site: SITES[site], token }
}

export const saveSession = (session: StoredSession) => browser.storage.local.set(session)

export const removeToken = () => browser.storage.local.remove("token")

export const getSiteByHost = (hostname: string): Site => {
    const isTheLittleF = hostname.split(".").includes("thelittlef")
    return isTheLittleF ? SITES.thelittlef : SITES.feridinha
}

export const getSiteByLanguage = (language: string): Site =>
    language.toLowerCase().startsWith("pt") ? SITES.feridinha : SITES.thelittlef
