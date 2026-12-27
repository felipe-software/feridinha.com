import { DASHBOARD_VIEW_COOKIE, UPLOADS_VIEW_COOKIE } from "@/config/cookies"
import { parseDashboardView, parseUploadsViewMode } from "@/lib/dashboardViews"
import { getInitialApiKeys, getInitialGgPlans, getInitialMyAlbums, getInitialUserData } from "@/services/api/server"
import { cookies } from "next/headers"
import DashboardPageClient from "./_page-client"

export default async function DashboardPage() {
    const cookieStore = await cookies()
    const initialView = parseDashboardView(cookieStore.get(DASHBOARD_VIEW_COOKIE)?.value)
    const initialUploadsView = parseUploadsViewMode(cookieStore.get(UPLOADS_VIEW_COOKIE)?.value)

    const [initialUserData, initialApiKeys, initialPlans, initialAlbums] = await Promise.all([
        getInitialUserData(),
        getInitialApiKeys(),
        getInitialGgPlans(),
        initialView === "albuns" ? getInitialMyAlbums() : undefined,
    ])

    return (
        <DashboardPageClient
            initialView={initialView}
            initialUploadsView={initialUploadsView}
            initialUserData={initialUserData}
            initialApiKeys={initialApiKeys}
            initialPlans={initialPlans}
            initialAlbums={initialAlbums}
        />
    )
}
