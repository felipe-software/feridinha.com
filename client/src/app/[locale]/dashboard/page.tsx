import { DASHBOARD_VIEW_COOKIE, UPLOADS_VIEW_COOKIE } from "@/config/cookies"
import { parseDashboardView, parseUploadsViewMode } from "@/lib/dashboardViews"
import { getInitialApiKeys, getInitialMyAlbums, getInitialUserData } from "@/services/api/server"
import { cookies } from "next/headers"
import DashboardPageClient from "./_page-client"

export default async function DashboardPage() {
    const cookieStore = await cookies()
    const initialView = parseDashboardView(cookieStore.get(DASHBOARD_VIEW_COOKIE)?.value)
    const initialUploadsView = parseUploadsViewMode(cookieStore.get(UPLOADS_VIEW_COOKIE)?.value)

    const [initialUserData, initialApiKeys, initialAlbums] = await Promise.all([
        getInitialUserData(),
        getInitialApiKeys(),
        initialView === "albuns" ? getInitialMyAlbums() : undefined,
    ])

    return (
        <DashboardPageClient
            initialView={initialView}
            initialUploadsView={initialUploadsView}
            initialUserData={initialUserData}
            initialApiKeys={initialApiKeys}
            initialAlbums={initialAlbums}
        />
    )
}
