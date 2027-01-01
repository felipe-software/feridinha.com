import HomePage from "@/app/[locale]/page"
import InstallModalOpener from "@/components/InstallModal/InstallModalOpener"

export { generateMetadata } from "@/app/[locale]/page"

export default function InstallPage() {
    return (
        <>
            <InstallModalOpener />
            <HomePage />
        </>
    )
}
