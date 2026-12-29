import type { MetadataRoute } from "next"
import { getRequestSite } from "@/lib/requestSite"

export default async function robots(): Promise<MetadataRoute.Robots> {
    const { url } = await getRequestSite()

    return {
        rules: {
            userAgent: "*",
            allow: "/",
        },
        sitemap: `${url}/sitemap.xml`,
    }
}
