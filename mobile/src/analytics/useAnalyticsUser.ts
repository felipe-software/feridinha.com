import { Analytics } from "app-analytics"
import { useEffect } from "react"
import { useIsLoggedIn, useUserId } from "@/history/store"

export const useAnalyticsUser = () => {
    const isLoggedIn = useIsLoggedIn()
    const userId = useUserId()

    useEffect(() => {
        if (userId || !isLoggedIn) Analytics.setUser(userId)
    }, [isLoggedIn, userId])
}
