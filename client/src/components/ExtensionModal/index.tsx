import { Container, Sites } from "@/components/ExtensionModal/styles"
import LoginButton from "@/components/LoginButton"
import useExtensionConnection from "@/hooks/useExtensionConnection"
import useTokenStore from "@/hooks/useToken"
import useUserDataStore from "@/hooks/useUserDataStore"
import { useTranslations } from "next-intl"
import { FaInstagram, FaReddit, FaTiktok, FaXTwitter } from "react-icons/fa6"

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
    const isConnected = useExtensionConnection()

    return (
        <Container role="dialog" aria-label={t("title")} onClick={(event) => event.stopPropagation()}>
            <h1>{t("title")}</h1>
            {!isConnected && <p>{t("extensionNotFound")}</p>}
            {token && userData && isConnected && (
                <p role="status">{t("connectedAs", { name: userData.name })}</p>
            )}
            {!token && (
                <>
                    <p>{t("guestNotice")}</p>
                    <LoginButton />
                </>
            )}
            <p>{t(token ? "tryIt" : "continueAsGuest")}</p>
            <Sites>
                {SITES.map(({ name, href, Icon }) => (
                    <a href={href} key={name}>
                        <Icon aria-hidden="true" />
                        {name}
                    </a>
                ))}
            </Sites>
            <p className="hint">{t("reloadTabs")}</p>
        </Container>
    )
}

export default ExtensionModal
