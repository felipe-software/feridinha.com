export const ONBOARDING_PATH = "/extension/installed"

const createSite = <Id extends string>(id: Id, name: string, domain: string) => ({
    id,
    name,
    domain,
    apiUrl: `https://api.${domain}`,
    filesUrl: `https://c.${domain}`,
    onboardingUrl: `https://${domain}${ONBOARDING_PATH}`,
})

export const SITES = {
    feridinha: createSite("feridinha", "Feridinha", "feridinha.com"),
    thelittlef: createSite("thelittlef", "The Little F", "thelittlef.com"),
}

export type SiteId = keyof typeof SITES
export type Site = (typeof SITES)[SiteId]

export const SESSION_COOKIE = "fd_session"
