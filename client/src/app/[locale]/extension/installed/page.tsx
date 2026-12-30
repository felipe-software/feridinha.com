import HomePage from "@/app/[locale]/page"
import ExtensionModalOpener from "@/components/ExtensionModal/ExtensionModalOpener"

export { generateMetadata } from "@/app/[locale]/page"

export default function ExtensionPage() {
    return (
        <>
            <ExtensionModalOpener />
            <HomePage />
        </>
    )
}
