import { Banner, Lens } from "@/components/DailyHighlight/ExtensionBanner/styles"
import InstallModal from "@/components/InstallModal"
import { NETWORKS } from "@/components/landing/FeaturesBox/ExtensionDemo/networks"
import { useModalStore } from "@/hooks/useModalStore"
import { createWeightedLogo } from "extension/logoShapes"
import { TWITTER } from "extension/platforms"
import { toPath } from "extension/shapes"
import { useTranslations } from "next-intl"
import { LuBookmark } from "react-icons/lu"

const { bar, stem, hook } = createWeightedLogo(TWITTER.weight)
const LOGO_PATH = [bar, stem, hook].map(toPath).join("")

const ExtensionBanner = () => {
    const t = useTranslations("ExtensionDemo")
    const setModalPage = useModalStore((state) => state.setPage)

    return (
        <Banner
            type="button"
            aria-haspopup="dialog"
            data-extension-banner
            onClick={() => setModalPage({ jsx: <InstallModal /> })}
        >
            <span className="headline">{t("headline")}</span>
            <span className="row">
                <span className="logos" aria-hidden="true">
                    {NETWORKS.map(({ id, Logo }) => (
                        <Logo key={id} />
                    ))}
                </span>
                <span className="install">{t("install")}</span>
            </span>
            <Lens aria-hidden="true">
                <img src="/extension/mallard.webp" alt="" />
                <span className="actions">
                    <span className="import">
                        <svg viewBox="-12 -12 24 24">
                            <path d={LOGO_PATH} />
                        </svg>
                    </span>
                    <LuBookmark />
                </span>
            </Lens>
        </Banner>
    )
}

export default ExtensionBanner
