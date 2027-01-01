import { useCallback, useState, type ReactNode } from "react"
import AccountScreen from "@/components/account/AccountScreen"
import AchievementSheet from "@/components/account/AchievementSheet"
import DeleteAccountSheet from "@/components/account/DeleteAccountSheet"
import LicensesScreen from "@/components/account/LicensesScreen"
import HighlightsScreen from "@/components/highlights/HighlightsScreen"
import HighlightStepsSheet from "@/components/highlights/HighlightStepsSheet"
import TabDock from "@/components/tabs/TabDock"
import TabScene from "@/components/tabs/TabScene"
import type { TabName } from "@/components/tabs/tabItems"
import CrossFade from "@/components/ui/CrossFade"
import { useIsSelecting } from "@/history/selection"
import type { Achievement } from "@/history/types"
import { useBack } from "@/launch/useBack"

const LICENSES_FADE = 150

type Props = { sendLabel: string; onSend: () => void; children: ReactNode }

const HomeTabs = ({ sendLabel, onSend, children }: Props) => {
    const [tab, setTab] = useState<TabName>("gallery")
    const [openedTabs, setOpenedTabs] = useState<TabName[]>(["gallery"])
    const [isDeleting, setIsDeleting] = useState(false)
    const [isReadingLicenses, setIsReadingLicenses] = useState(false)
    const [isShowingSteps, setIsShowingSteps] = useState(false)
    const [achievement, setAchievement] = useState<Achievement>()
    const isSelecting = useIsSelecting()
    const showSteps = useCallback(() => setIsShowingSteps(true), [])

    const openTab = (next: TabName) => {
        setTab(next)
        if (!openedTabs.includes(next)) setOpenedTabs([...openedTabs, next])
    }
    const openGallery = () => openTab("gallery")

    const send = () => {
        openGallery()
        onSend()
    }

    useBack(tab === "gallery" ? undefined : openGallery)

    return (
        <>
            <TabScene isFocused={tab === "gallery"}>{children}</TabScene>
            {openedTabs.includes("highlights") && (
                <TabScene isFocused={tab === "highlights"}>
                    <HighlightsScreen isFocused={tab === "highlights"} onShowSteps={showSteps} />
                </TabScene>
            )}
            {openedTabs.includes("account") && (
                <TabScene isFocused={tab === "account"}>
                    <AccountScreen
                        onDelete={() => setIsDeleting(true)}
                        onOpenLicenses={() => setIsReadingLicenses(true)}
                        onOpenAchievement={setAchievement}
                    />
                </TabScene>
            )}
            {!isSelecting && <TabDock tab={tab} sendLabel={sendLabel} onChangeTab={openTab} onSend={send} />}
            <CrossFade name={isReadingLicenses ? "licenses" : "tabs"} duration={LICENSES_FADE}>
                {isReadingLicenses && <LicensesScreen onClose={() => setIsReadingLicenses(false)} />}
            </CrossFade>
            {isShowingSteps && (
                <HighlightStepsSheet onOpenGallery={openGallery} onClosed={() => setIsShowingSteps(false)} />
            )}
            {achievement && <AchievementSheet achievement={achievement} onClosed={() => setAchievement(undefined)} />}
            {isDeleting && <DeleteAccountSheet onClosed={() => setIsDeleting(false)} />}
        </>
    )
}

export default HomeTabs
