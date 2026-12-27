"use client"

import PrivateRoute from "@/components/PrivateRoute"
import { DASHBOARD_VIEW_COOKIE } from "@/config/cookies"
import { useCookiePreference } from "@/hooks/useCookiePreference"
import useUserData from "@/hooks/useUserData"
import type { UserData } from "@/hooks/useUserDataStore"
import { parseDashboardView, type DashboardView, type UploadsViewMode } from "@/lib/dashboardViews"
import type { Album, ApiKey } from "@/services/api"
import Achievement from "@/components/dashboard/Achievement"
import { AlbunsView } from "@/components/dashboard/AlbunsView"
import DeleteAccountLink from "@/components/dashboard/DeleteAccountLink"
import Integrations from "@/components/dashboard/IntegrationsBox"
import LinkedAccountsBox from "@/components/dashboard/LinkedAccountsBox"
import ProfileIdentityPicker from "@/components/dashboard/ProfileIdentityPicker"
import { UploadsView } from "@/components/dashboard/UploadsView"
import { formatUploadLimit } from "@/utils"
import { AnimatePresence } from "motion/react"
import { useFormatter, useTranslations } from "next-intl"
import { useEffect } from "react"
import {
    LuCloudUpload,
    LuDot,
    LuPackagePlus,
    LuTicketCheck,
} from "react-icons/lu"
import {
    AchievementsBox,
    Column,
    IdentityCard,
    PageContainer,
} from "@/components/dashboard/styles"

interface DashboardPageProps {
    initialView: DashboardView
    initialUploadsView: UploadsViewMode
    initialApiKeys?: ApiKey[]
    initialAlbums?: Album[]
}

function DashboardPage({ initialView, initialUploadsView, initialApiKeys, initialAlbums }: DashboardPageProps) {
    const user = useUserData()
    const t = useTranslations("Dashboard")
    const format = useFormatter()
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

    return (
        <PageContainer id="uploads-view-box" style={{ viewTransitionName: "page-content" }}>
            <div className="content-wrapper">
                <IdentityCard>
                    <div className="profile-photo">
                        {/* OAuth profile images use provider-controlled hosts. */}
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img className="userPhoto" src={user.data.profileImage} alt="" />
                        <ProfileIdentityPicker accounts={user.data.authProviders} />
                    </div>
                    <div className="column">
                        <h1 className="userName">{user.data.name}</h1>
                        <div className="userStats">
                            <span className="userRole">{user.data.role}</span>
                            <LuDot className="dot" />
                            <span className="group">
                                <LuCloudUpload />
                                <span>{user.data.uploadCount}</span>
                            </span>
                            <LuDot className="dot" />
                            <span className="group">
                                <LuPackagePlus />
                                <span>{formatUploadLimit(user.data.readableLimit)}</span>
                            </span>
                            <LuDot className="dot" />
                            <span className="group">
                                <LuTicketCheck />
                                <span>
                                    {format.dateTime(
                                        new Date(user.data.createdAt),
                                        {
                                            day: "numeric",
                                            month: "numeric",
                                            year: "numeric",
                                        },
                                    )}
                                </span>
                            </span>
                        </div>
                    </div>
                    <AchievementsBox>
                        <span className="title">{t("achievements")}</span>
                        <div className="row">
                            {user.data?.achievements.map((achievement) => (
                                <Achievement
                                    key={achievement.id}
                                    achievement={achievement}
                                />
                            ))}
                        </div>
                    </AchievementsBox>
                    <LinkedAccountsBox
                        linkedAccounts={user.data.authProviders}
                    />
                    <Integrations initialApiKeys={initialApiKeys} />
                    <DeleteAccountLink />
                </IdentityCard>

                <Column>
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
                </Column>
            </div>
        </PageContainer>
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
