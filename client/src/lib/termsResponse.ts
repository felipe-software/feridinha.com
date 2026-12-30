import { getRequestSite } from "@/lib/requestSite"
import { readFile } from "node:fs/promises"
import path from "node:path"

const TEMPLATE_PATH = path.join(process.cwd(), "src/legal/terms-of-service.html")

export const getTermsResponse = async () => {
    const { name, domain, url, locales, socialImage } = await getRequestSite()
    const template = await readFile(TEMPLATE_PATH, "utf8")
    const values: Record<string, string | number> = {
        name,
        domain,
        faqPath: locales[0] === "en" ? "/faq" : "/en/faq",
        socialImageUrl: `${url}${socialImage.path}`,
        socialImageWidth: socialImage.width,
        socialImageHeight: socialImage.height,
    }
    const html = template.replace(/\{\{(\w+)\}\}/g, (_match, key: string) => String(values[key]))

    return new Response(html, {
        headers: {
            "content-type": "text/html; charset=utf-8",
            "cache-control": "public, max-age=0",
        },
    })
}
