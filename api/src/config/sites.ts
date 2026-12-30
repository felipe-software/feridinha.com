import { myEnv } from "@/config/env";
import type { ApiLocale } from "@/i18n/config";

const MAIN_DOMAIN = "feridinha.com";
export const THELITTLEF_ZONE_ID = "c874d57abfbb04354e92e33ea5c54327";

type SiteId = "feridinha" | "thelittlef";

const createSite = (id: SiteId, domain: string, locale: ApiLocale) => {
    const toSiteUrl = (url: string) => url.replaceAll(MAIN_DOMAIN, domain);

    return {
        id,
        locale,
        toSiteUrl,
        clientUrl: toSiteUrl(myEnv.CLIENT_URL),
        filesUrl: toSiteUrl(myEnv.IMAGE_PREFIX_URL),
        cdnUrl: toSiteUrl(myEnv.S3_RESULT_URL),
        cookieDomain: toSiteUrl(myEnv.COOKIE_DOMAIN),
    };
};

export type Site = ReturnType<typeof createSite>;

export const SITES = {
    feridinha: createSite("feridinha", MAIN_DOMAIN, "pt-BR"),
    thelittlef: createSite("thelittlef", "thelittlef.com", "en"),
};

export const getRequestSite = ({ hostname }: { hostname?: string }): Site =>
    hostname?.toLowerCase().split(".").includes("thelittlef") ? SITES.thelittlef : SITES.feridinha;
