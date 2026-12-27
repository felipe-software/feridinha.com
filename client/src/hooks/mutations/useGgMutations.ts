import apiService from "@/services/api"
import { useMutation } from "@tanstack/react-query"

export const useCreateGgPaymentMutation = () =>
    useMutation({
        mutationKey: ["gg", "payment", "create"],
        mutationFn: apiService.createGgPayment,
    })
