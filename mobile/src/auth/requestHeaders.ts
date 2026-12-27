import { languageTag } from "@/i18n"

export const getRequestHeaders = (token: string | null) => ({
    "Accept-Language": languageTag,
    ...(token && { Authorization: `Bearer ${token}` }),
})
