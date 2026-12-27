import { useSafeAreaInsets, View } from "nitro-ui-renderer"
import { useState, type ReactNode } from "react"
import AccountScreen from "@/components/account/AccountScreen"
import DeleteAccountSheet from "@/components/account/DeleteAccountSheet"
import HomeHeader from "@/components/gallery/HomeHeader"
import TabDock from "@/components/tabs/TabDock"
import TabScene from "@/components/tabs/TabScene"
import type { TabName } from "@/components/tabs/tabItems"
import { useBack } from "@/launch/useBack"

type Props = { sendLabel: string; onSend: () => void; children: ReactNode }

const HomeTabs = ({ sendLabel, onSend, children }: Props) => {
    const { top } = useSafeAreaInsets()
    const [tab, setTab] = useState<TabName>("gallery")
    const [isDeleting, setIsDeleting] = useState(false)
    const openGallery = () => setTab("gallery")

    const send = () => {
        openGallery()
        onSend()
    }

    useBack(tab === "account" ? openGallery : undefined)

    return (
        <>
            <TabScene isFocused={tab === "gallery"}>
                <View layout={{ flex: 1, paddingTop: top }}>
                    <HomeHeader />
                    <View layout={{ flex: 1 }}>{children}</View>
                </View>
            </TabScene>
            {tab === "account" && (
                <TabScene isFocused>
                    <AccountScreen onDelete={() => setIsDeleting(true)} />
                </TabScene>
            )}
            <TabDock tab={tab} sendLabel={sendLabel} onChangeTab={setTab} onSend={send} />
            {isDeleting && <DeleteAccountSheet onClosed={() => setIsDeleting(false)} />}
        </>
    )
}

export default HomeTabs
