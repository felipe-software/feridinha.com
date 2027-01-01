import { useIsLoggedIn } from "@/hooks/useSession"
import { saveRenewedToken } from "@/hooks/useToken"
import useUserDataStore, { type UserData } from "@/hooks/useUserDataStore"
import { useUserDataQuery } from "@/hooks/queries/useUserDataQuery"
import { useEffect } from "react"

const useUserData = (options: { initialData?: UserData; refetchOnMount?: boolean } = {}) => {
    const isLoggedIn = useIsLoggedIn()
    const { setUserData } = useUserDataStore()
    const query = useUserDataQuery({ enabled: isLoggedIn, ...options })

    useEffect(() => {
        if (!query.data) return
        setUserData(query.data)
        if (query.data.renewedToken) saveRenewedToken(query.data.renewedToken)
    }, [query.data, setUserData])

    return query
}

export default useUserData
