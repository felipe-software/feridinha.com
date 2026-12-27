import { useDocumentData } from "@/hooks/useSession"
import apiService, { type GgPlan } from "@/services/api"
import { useQuery } from "@tanstack/react-query"

const PAYMENT_POLL_MS = 5000

export const useGgPlansQuery = (initialPlans?: GgPlan[]) => {
    const documentPlans = useDocumentData(initialPlans)

    return useQuery({
        queryKey: ["gg", "plans"],
        queryFn: apiService.fetchGgPlans,
        initialData: documentPlans && { success: true as const, message: "", data: documentPlans },
        select: (response) => (response.success ? response.data : undefined),
    })
}

export const useGgPaymentQuery = (id = "") =>
    useQuery({
        queryKey: ["gg", "payment", id],
        queryFn: () => apiService.fetchGgPayment(id),
        enabled: id !== "",
        select: (response) => response.success && response.data?.isPaid === true,
        refetchInterval: ({ state }) => {
            const isPaid = state.data?.success && state.data.data?.isPaid
            return isPaid ? false : PAYMENT_POLL_MS
        },
        refetchOnWindowFocus: "always",
    })
