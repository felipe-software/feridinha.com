import { useIsLoggedIn } from "@/hooks/useSession"
import useUserDataStore, { type UserData } from "@/hooks/useUserDataStore"
import { useUserDataQuery } from "@/hooks/queries/useUserDataQuery"
import { useEffect } from "react"

const useUserData = (options: { initialData?: UserData; refetchOnMount?: boolean } = {}) => {
    const isLoggedIn = useIsLoggedIn()
    const { setUserData } = useUserDataStore()
    const query = useUserDataQuery({ enabled: isLoggedIn, ...options })

    useEffect(() => {
        if (query.data) setUserData(query.data)
    }, [query.data, setUserData])

    return query
}

export default useUserData
