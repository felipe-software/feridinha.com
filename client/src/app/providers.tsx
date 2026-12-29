"use client"

import "@/lib/suppress-react-ref-warning"
import { QueryClientProvider } from "@tanstack/react-query"
import { useState } from "react"
import queryClient, { createQueryClient } from "@/config/queryClient"
import type { SiteId } from "@/config/sites"
import { ServerLoginContext } from "@/hooks/useSession"
import { SiteContext } from "@/hooks/useSite"
import { PostHogProvider } from "posthog-js/react"
import NavBar from "@/components/Navbar"
import { Modal } from "@/components/Modal"
import LoginCallback from "@/components/LoginCallback"
import { ToastContainer } from "react-toastify"
import "react-toastify/dist/ReactToastify.css"
import { LuCheck, LuInfo, LuLoaderCircle, LuTriangleAlert, LuX } from "react-icons/lu"
import {
    POSTHOG_PROXY_PATH,
    obfuscatePostHogUrl,
} from "@/config/posthog"
import { stripOAuthFragmentFromUrl } from "@/lib/oauth"

const getIcon = ({ type }: any) => {
    switch (type) {
        case "info":
            return <LuInfo className="notification-icon notification-info" />
        case "error":
            return <LuX className="notification-icon notification-error" />
        case "success":
            return <LuCheck className="notification-icon notification-success" />
        case "warning":
            return <LuTriangleAlert className="notification-icon notification-warning" />
        case "default":
            return <LuLoaderCircle className="notification-icon notification-loading spin-animation" />
        default:
            return null
    }
}

export function Providers({
    children,
    siteId,
    isMuralAvailable,
    isOpenSource,
    isLoggedIn,
}: {
    children: React.ReactNode
    siteId: SiteId
    isLoggedIn: boolean
    isMuralAvailable: boolean
    isOpenSource: boolean
}) {
    const [client] = useState(() => (typeof window === "undefined" ? createQueryClient() : queryClient))

    return (
        <PostHogProvider
            apiKey={process.env.NEXT_PUBLIC_POSTHOG_KEY || ""}
            options={{
                api_host: POSTHOG_PROXY_PATH,
                ui_host: process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://us.posthog.com",
                rewriteRequestPath: obfuscatePostHogUrl,
                disable_capture_url_hashes: true,
                before_send: (event) => {
                    if (!event) return null
                    for (const [key, value] of Object.entries(
                        event.properties ?? {},
                    )) {
                        if (
                            typeof value === "string" &&
                            (key.includes("url") || key.includes("referrer"))
                        ) {
                            event.properties[key] =
                                stripOAuthFragmentFromUrl(value)
                        }
                    }
                    return event
                },
            }}
        >
            <QueryClientProvider client={client}>
                <SiteContext value={siteId}>
                    <ServerLoginContext value={isLoggedIn}>
                        <NavBar isMuralAvailable={isMuralAvailable} isOpenSource={isOpenSource} />
                        <LoginCallback />
                        {children}
                        <ToastContainer
                            theme="dark"
                            autoClose={15000}
                            closeOnClick={true}
                            stacked={false}
                            toastClassName={"toast-notification"}
                            icon={getIcon}
                        />
                        <Modal />
                    </ServerLoginContext>
                </SiteContext>
            </QueryClientProvider>
        </PostHogProvider>
    )
}
