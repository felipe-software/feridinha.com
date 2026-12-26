import { Button } from "@/components/Button"
import ImportDemo from "@/components/ExtensionModal/ImportDemo"
import { Container, Sites } from "@/components/ExtensionModal/styles"
import LoginButton from "@/components/LoginButton"
import useExtensionConnection from "@/hooks/useExtensionConnection"
import useTokenStore from "@/hooks/useToken"
import useUserDataStore from "@/hooks/useUserDataStore"
import { useTranslations } from "next-intl"
import { FaInstagram, FaReddit, FaTiktok, FaXTwitter } from "react-icons/fa6"
import { FiRefreshCw } from "react-icons/fi"

const SITES = [
    { name: "X", href: "https://x.com", Icon: FaXTwitter },
    { name: "Instagram", href: "https://www.instagram.com", Icon: FaInstagram },
    { name: "TikTok", href: "https://www.tiktok.com", Icon: FaTiktok },
    { name: "Reddit", href: "https://www.reddit.com", Icon: FaReddit },
]

const ExtensionModal = () => {
    const t = useTranslations("Extension")
    const token = useTokenStore((state) => state.token)
    const userData = useUserDataStore((state) => state.userData)
    const isMissing = useExtensionConnection() === "missing"

    return (
        <Container role="dialog" aria-labelledby="extension-title" onClick={(event) => event.stopPropagation()}>
            <ImportDemo isMissing={isMissing} />
            <div className="content">
                <h1 id="extension-title">{t(isMissing ? "missingTitle" : "title")}</h1>
                {isMissing ? (
                    <>
                        <p>{t("missingNotice")}</p>
                        <Button variant="white" icon={<FiRefreshCw />} onClick={() => window.location.reload()}>
                            {t("reloadPage")}
                        </Button>
                    </>
                ) : (
                    <>
                        {token && userData && (
                            <p>{t.rich("connectedAs", { name: userData.name, b: (chunks) => <b>{chunks}</b> })}</p>
                        )}
                        {!token && (
                            <>
                                <p>{t("guestNotice")}</p>
                                <LoginButton />
                            </>
                        )}
                        <Sites>
                            {SITES.map(({ name, href, Icon }) => (
                                <a href={href} key={name} aria-label={name}>
                                    <Icon aria-hidden="true" />
                                </a>
                            ))}
                        </Sites>
                        <p className="hint">{t("reloadTabs")}</p>
                    </>
                )}
            </div>
        </Container>
    )
}

export default ExtensionModal
