import apiService, { type HighlightSuggestionInput } from "@/services/api"
import { useMutation } from "@tanstack/react-query"
import { useTranslations } from "next-intl"
import { toast } from "react-toastify"

const RETRIES_WHILE_UPLOAD_IS_SAVED = 5
const RETRY_DELAY = 2000

const suggestHighlight = async (params: HighlightSuggestionInput) => {
    const response = await apiService.suggestHighlight(params)
    if (!response.success && response.code === "upload_not_found") throw new Error(response.error)
    return response
}

export const useSuggestHighlightMutation = ({ onSent }: { onSent: () => void }) => {
    const t = useTranslations("DailyHighlight")

    return useMutation({
        mutationKey: ["highlight", "suggest"],
        mutationFn: suggestHighlight,
        retry: RETRIES_WHILE_UPLOAD_IS_SAVED,
        retryDelay: RETRY_DELAY,
        onSuccess: (response) => {
            if (response.success) return onSent()
            toast.error(response.error)
        },
        onError: () => {
            toast.error(t("sendError"))
        },
    })
}
