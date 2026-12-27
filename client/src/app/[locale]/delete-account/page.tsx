import DeleteAccount from "@/components/deleteAccount"
import type { AppLocale } from "@/i18n/config"
import { buildPageMetadata } from "@/lib/seo"
import type { Metadata } from "next"

type DeleteAccountPageProps = {
    params: Promise<{ locale: AppLocale }>
}

export async function generateMetadata({ params }: DeleteAccountPageProps): Promise<Metadata> {
    const { locale } = await params
    return buildPageMetadata("deleteAccount", locale)
}

export default function DeleteAccountPage() {
    return <DeleteAccount />
}
