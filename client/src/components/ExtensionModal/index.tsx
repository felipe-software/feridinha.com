import { Button } from "@/components/Button"
import ImportDemo from "@/components/ExtensionModal/ImportDemo"
import SettingSwitch from "@/components/ExtensionModal/SettingSwitch"
import { Container, Intro, Settings } from "@/components/ExtensionModal/styles"
import LoginButton from "@/components/LoginButton"
import useExtensionConnection from "@/hooks/useExtensionConnection"
import useTokenStore from "@/hooks/useToken"
import useUserDataStore from "@/hooks/useUserDataStore"
import { useTranslations } from "next-intl"
import { FiRefreshCw } from "react-icons/fi"

const SETTINGS = ["autoCopy", "autoDownload", "autoOpen"] as const

const ExtensionModal = () => {
    const t = useTranslations("Extension")
    const token = useTokenStore((state) => state.token)
    const userData = useUserDataStore((state) => state.userData)
    const { status, settings, saveSettings } = useExtensionConnection()
    const isMissing = status === "missing"

    return (
        <Container role="dialog" aria-labelledby="extension-title" onClick={(event) => event.stopPropagation()}>
            <Intro $isMissing={isMissing} $hasWave={!!settings}>
                <ImportDemo isMissing={isMissing} />
                <div className="content">
                    <h1 id="extension-title">{t(isMissing ? "missingTitle" : "title")}</h1>
                    {isMissing && (
                        <>
                            <p>{t("missingNotice")}</p>
                            <Button variant="white" icon={<FiRefreshCw />} onClick={() => window.location.reload()}>
                                {t("reloadPage")}
                            </Button>
                        </>
                    )}
                    {!isMissing && token && userData && (
                        <p>{t.rich("connectedAs", { name: userData.name, b: (chunks) => <b>{chunks}</b> })}</p>
                    )}
                    {!isMissing && !token && (
                        <>
                            <p>{t("guestNotice")}</p>
                            <div className="login">
                                <LoginButton />
                            </div>
                        </>
                    )}
                </div>
            </Intro>
            {settings && (
                <Settings aria-labelledby="extension-settings">
                    <h2 id="extension-settings">{t("settings")}</h2>
                    {SETTINGS.map((name) => (
                        <SettingSwitch
                            key={name}
                            label={t(name)}
                            isOn={settings[name]}
                            onToggle={() => saveSettings({ ...settings, [name]: !settings[name] })}
                        />
                    ))}
                </Settings>
            )}
        </Container>
    )
}

export default ExtensionModal
