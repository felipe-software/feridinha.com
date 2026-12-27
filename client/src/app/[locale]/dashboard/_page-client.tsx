"use client"

import PrivateRoute from "@/components/PrivateRoute"
import { DASHBOARD_VIEW_COOKIE } from "@/config/cookies"
import { useCookiePreference } from "@/hooks/useCookiePreference"
import useUserData from "@/hooks/useUserData"
import type { UserData } from "@/hooks/useUserDataStore"
import { parseDashboardView, type DashboardView, type UploadsViewMode } from "@/lib/dashboardViews"
import type { Album, ApiKey, GgPlan } from "@/services/api"
import Achievement from "@/components/dashboard/Achievement"
import { AlbunsView } from "@/components/dashboard/AlbunsView"
import DashboardTabs, { type DashboardTab } from "@/components/dashboard/DashboardTabs"
import DeleteAccountLink from "@/components/dashboard/DeleteAccountLink"
import Integrations from "@/components/dashboard/IntegrationsBox"
import LinkedAccountsBox from "@/components/dashboard/LinkedAccountsBox"
import ProfileHeader from "@/components/dashboard/ProfileHeader"
import { UploadsView } from "@/components/dashboard/UploadsView"
import { AnimatePresence } from "motion/react"
import { useEffect, useState } from "react"
import { AccountPanel, AchievementsList, DashboardContainer } from "@/components/dashboard/styles"

interface DashboardPageProps {
    initialView: DashboardView
    initialUploadsView: UploadsViewMode
    initialApiKeys?: ApiKey[]
    initialPlans?: GgPlan[]
    initialAlbums?: Album[]
}

function DashboardPage({
    initialView,
    initialUploadsView,
    initialApiKeys,
    initialPlans,
    initialAlbums,
}: DashboardPageProps) {
    const user = useUserData()
    const [tab, setTab] = useState<DashboardTab>("uploads")
    const [currentMainView, handleChangeView] = useCookiePreference(
        DASHBOARD_VIEW_COOKIE,
        parseDashboardView,
        initialView,
    )

    useEffect(() => {
        document.documentElement.style.setProperty(
            "--nav-highlight",
            "var(--dracula-cyan)",
        )
    }, [])

    if (!user.data) return null

    const { achievements } = user.data
    const unlockedCount = achievements.filter(({ secretUrl }) => secretUrl).length

    return (
        <DashboardContainer id="uploads-view-box" style={{ viewTransitionName: "page-content" }}>
            <ProfileHeader user={user.data} initialPlans={initialPlans} />
            <div className="content">
                <DashboardTabs active={tab} achievementCount={unlockedCount} onChange={setTab} />
                <div role="tabpanel" id="panel-uploads" aria-labelledby="tab-uploads" hidden={tab !== "uploads"}>
                    {tab === "uploads" && (
                        <AnimatePresence mode="popLayout" initial={false}>
                            {currentMainView === "uploads" && (
                                <UploadsView
                                    key={"er"}
                                    initialView={initialUploadsView}
                                    handleChangeView={handleChangeView}
                                />
                            )}
                            {currentMainView === "albuns" && (
                                <AlbunsView
                                    key={"er"}
                                    initialAlbums={initialAlbums}
                                    handleChangeView={handleChangeView}
                                />
                            )}
                        </AnimatePresence>
                    )}
                </div>
                <div
                    role="tabpanel"
                    id="panel-achievements"
                    aria-labelledby="tab-achievements"
                    hidden={tab !== "achievements"}
                >
                    <AchievementsList>
                        {achievements.map((achievement) => (
                            <Achievement key={achievement.id} achievement={achievement} />
                        ))}
                    </AchievementsList>
                </div>
                <div role="tabpanel" id="panel-account" aria-labelledby="tab-account" hidden={tab !== "account"}>
                    <AccountPanel>
                        <LinkedAccountsBox linkedAccounts={user.data.authProviders} />
                        <Integrations initialApiKeys={initialApiKeys} />
                    </AccountPanel>
                    <DeleteAccountLink />
                </div>
            </div>
        </DashboardContainer>
    )
}

export default function DashboardPageClient({
    initialUserData,
    ...props
}: DashboardPageProps & { initialUserData?: UserData }) {
    useUserData({ initialData: initialUserData })

    return (
        <PrivateRoute>
            <DashboardPage {...props} />
        </PrivateRoute>
    )
}
