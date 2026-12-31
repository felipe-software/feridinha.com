import { useState, type ReactNode } from "react"
import AccountScreen from "@/components/account/AccountScreen"
import DeleteAccountSheet from "@/components/account/DeleteAccountSheet"
import LicensesScreen from "@/components/account/LicensesScreen"
import TabDock from "@/components/tabs/TabDock"
import TabScene from "@/components/tabs/TabScene"
import type { TabName } from "@/components/tabs/tabItems"
import CrossFade from "@/components/ui/CrossFade"
import { useBack } from "@/launch/useBack"

const LICENSES_FADE = 150

type Props = { sendLabel: string; onSend: () => void; children: ReactNode }

const HomeTabs = ({ sendLabel, onSend, children }: Props) => {
    const [tab, setTab] = useState<TabName>("gallery")
    const [isDeleting, setIsDeleting] = useState(false)
    const [isReadingLicenses, setIsReadingLicenses] = useState(false)
    const openGallery = () => setTab("gallery")

    const send = () => {
        openGallery()
        onSend()
    }

    useBack(tab === "account" ? openGallery : undefined)

    return (
        <>
            <TabScene isFocused={tab === "gallery"}>{children}</TabScene>
            {tab === "account" && (
                <TabScene isFocused>
                    <AccountScreen
                        onDelete={() => setIsDeleting(true)}
                        onOpenLicenses={() => setIsReadingLicenses(true)}
                    />
                </TabScene>
            )}
            <TabDock tab={tab} sendLabel={sendLabel} onChangeTab={setTab} onSend={send} />
            <CrossFade name={isReadingLicenses ? "licenses" : "tabs"} duration={LICENSES_FADE}>
                {isReadingLicenses && <LicensesScreen onClose={() => setIsReadingLicenses(false)} />}
            </CrossFade>
            {isDeleting && <DeleteAccountSheet onClosed={() => setIsDeleting(false)} />}
        </>
    )
}

export default HomeTabs
