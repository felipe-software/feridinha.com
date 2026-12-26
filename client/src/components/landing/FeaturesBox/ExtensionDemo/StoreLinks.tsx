import { Stores } from "@/components/landing/FeaturesBox/ExtensionDemo/styles"
import { canInstallExtension, PUBLISHED_STORES } from "@/lib/extensionStore"
import { useTranslations } from "next-intl"

const StoreLinks = () => {
    const t = useTranslations("ExtensionDemo")
    if (!canInstallExtension()) return null

    return (
        <Stores data-extension-stores>
            {PUBLISHED_STORES.map(({ browser, url, Icon }) => (
                <a href={url} target="_blank" rel="noreferrer" key={browser}>
                    <Icon aria-hidden="true" />
                    {t("installOn", { browser })}
                </a>
            ))}
        </Stores>
    )
}

export default StoreLinks
