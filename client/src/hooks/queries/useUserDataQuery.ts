import apiService from "@/services/api"
import type { AuthSessionErrorCode } from "@/services/api/authSession"
import { useDocumentData, useHasHydrated } from "@/hooks/useSession"
import type { Upload, UserData } from "@/hooks/useUserDataStore"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { useCallback } from "react"

export const USER_DATA_QUERY_KEY = ["userData"] as const

type UserDataErrorName = AuthSessionErrorCode | "ApiError"

export class UserDataError extends Error {
    name: UserDataErrorName
    code?: string

    constructor({
        name,
        message,
        cause,
        code,
    }: {
        name: UserDataErrorName
        message: string
        cause?: unknown
        code?: string
    }) {
        super(message, { cause })
        this.name = name
        this.code = code
    }
}

export const fetchUserDataQuery = async () => {
    const response = await apiService.fetchUserData()
    if (response.success && response.data) return response.data

    throw new UserDataError({
        message: response.success ? "Missing user data" : response.error,
        name: response.success
            ? "ApiError"
            : (response.code as AuthSessionErrorCode) || "ApiError",
        code: response.code,
    })
}

export const useUserDataQuery = ({
    enabled,
    retry,
    initialData,
    refetchOnMount = true,
}: {
    enabled: boolean
    retry?: boolean
    initialData?: UserData
    refetchOnMount?: boolean
}) => {
    const hasHydrated = useHasHydrated()
    const documentData = useDocumentData(initialData)

    return useQuery({
        queryKey: USER_DATA_QUERY_KEY,
        queryFn: fetchUserDataQuery,
        enabled,
        retry,
        initialData: documentData,
        refetchOnMount: hasHydrated && refetchOnMount ? "always" : false,
    })
}

export const useUpdateUpload = () => {
    const queryClient = useQueryClient()

    return useCallback(
        (upload: Upload) => {
            queryClient.setQueryData<UserData>(USER_DATA_QUERY_KEY, (userData) => {
                if (!userData) return userData
                return {
                    ...userData,
                    uploads: userData.uploads.map((current) => (current.name === upload.name ? upload : current)),
                }
            })
        },
        [queryClient],
    )
}
