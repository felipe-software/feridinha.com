import type { MetadataRoute } from "next"
import { getRequestSite } from "@/lib/requestSite"
import { getSitemapEntries } from "@/lib/seo"

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    return getSitemapEntries(await getRequestSite())
}
