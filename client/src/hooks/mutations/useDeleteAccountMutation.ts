import apiService from "@/services/api"
import { useMutation, type UseMutationOptions } from "@tanstack/react-query"

type DeleteAccountResult = Awaited<ReturnType<typeof apiService.deleteAccount>>
type Options = Omit<UseMutationOptions<DeleteAccountResult>, "mutationFn" | "mutationKey">

export const useDeleteAccountMutation = (options?: Options) => useMutation({
    ...options,
    mutationKey: ["account", "delete"],
    mutationFn: apiService.deleteAccount,
})
