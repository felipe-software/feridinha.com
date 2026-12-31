import type { Metadata } from "next"
import type { AppLocale } from "@/i18n/config"
import { buildPageMetadata } from "@/lib/seo"
import { getRequestSite } from "@/lib/requestSite"
import { getInitialHomeReviews, getInitialUploadLimit, hasExtensionCookie } from "@/services/api/server"
import HomePageClient from "./_page-client"

type HomePageProps = {
    params: Promise<{ locale: AppLocale }>
}

export async function generateMetadata({ params }: HomePageProps): Promise<Metadata> {
    const { locale } = await params
    return buildPageMetadata("home", locale, await getRequestSite())
}

export default async function HomePage() {
    const [initialReviews, initialUploadLimit, hasExtension] = await Promise.all([
        getInitialHomeReviews(),
        getInitialUploadLimit(),
        hasExtensionCookie(),
    ])

    return (
        <HomePageClient
            initialReviews={initialReviews}
            initialUploadLimit={initialUploadLimit}
            hasExtension={hasExtension}
        />
    )
}
