import ExtensionModal from "@/components/ExtensionModal"
import InstallDemo from "@/components/InstallModal/InstallDemo"
import { Card, Content, Dialog, StoreLink } from "@/components/InstallModal/styles"
import { EXTENSION_COOKIE } from "@/config/cookies"
import useExtensionConnection from "@/hooks/useExtensionConnection"
import useInstallPath from "@/hooks/useInstallPath"
import { useModalStore } from "@/hooks/useModalStore"
import useSite from "@/hooks/useSite"
import { canInstallHere, getStores } from "@/lib/extensionStore"
import Cookies from "js-cookie"
import { useTranslations } from "next-intl"
import { LuX } from "react-icons/lu"
import { useEventListener } from "usehooks-ts"

const InstallModal = () => {
    const t = useTranslations()
    const { locales } = useSite()
    const [siteLocale] = locales
    const setModalPage = useModalStore((state) => state.setPage)
    const close = () => setModalPage(null)
    const { status } = useExtensionConnection()
    const hasExtension = status === "checking" ? Boolean(Cookies.get(EXTENSION_COOKIE)) : status === "connected"

    useInstallPath()

    useEventListener("keydown", (event) => {
        if (event.key === "Escape") close()
    })

    if (hasExtension) return <ExtensionModal />

    return (
        <Dialog>
            <Card
                role="dialog"
                aria-modal="true"
                aria-labelledby="install-title"
                onClick={(event) => event.stopPropagation()}
            >
                <InstallDemo />
                <Content>
                    <div className="intro">
                        <h1 id="install-title">{t("Extension.title")}</h1>
                        <p>{t("ExtensionDemo.about")}</p>
                        {!canInstallHere() && <p>{t("ExtensionDemo.devices")}</p>}
                    </div>
                    <div className="stores">
                        {getStores(siteLocale).map(({ platform, url, logo, isCurrent }) => (
                            <StoreLink $isCurrent={isCurrent} href={url} target="_blank" rel="noreferrer" key={platform}>
                                <img src={logo} alt="" />
                                {t(`ExtensionDemo.stores.${platform}`)}
                            </StoreLink>
                        ))}
                    </div>
                </Content>
                <button className="close" type="button" aria-label={t("DailyHighlight.close")} onClick={close} autoFocus>
                    <LuX />
                </button>
            </Card>
        </Dialog>
    )
}

export default InstallModal
