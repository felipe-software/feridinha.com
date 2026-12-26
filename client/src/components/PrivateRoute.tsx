"use client"

import { useHasHydrated, useIsLoggedIn } from "@/hooks/useSession"
import useUserData from "@/hooks/useUserData"
import { handleAuthSessionError } from "@/services/api/authSession"
import { useRouter } from "@/i18n/navigation"
import { useTranslations } from "next-intl"

import React, { ReactNode, useEffect } from "react"
import { toast } from "react-toastify"

const PrivateRoute: React.FC<{ children: ReactNode }> = ({ children }) => {
    const user = useUserData()
    const isLoggedIn = useIsLoggedIn()
    const hasHydrated = useHasHydrated()
    const router = useRouter()
    const t = useTranslations("Auth")

    useEffect(() => {
        if(!hasHydrated) return
        if (!isLoggedIn) {
            toast.warn(t("mustLogin"))
            router.push("/")
            return
        }
        return () => {}
    }, [isLoggedIn, hasHydrated, router, t])

    useEffect(() => {
        if (!user.error) return
        if (handleAuthSessionError(user.error.name, user.error.message)) {
            router.push("/")
        } else {
            toast.error(
                user.error.message ??
                    t("sessionLoadError"),
            )
        }
    }, [user.error, router, t])

    if (isLoggedIn && user.data && !user.error) {
        return children
    }

    return null
}

export default PrivateRoute
