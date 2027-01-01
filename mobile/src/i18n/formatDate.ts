import { languageTag } from "@/i18n"

export const formatDate = (date: string) =>
    new Date(date).toLocaleDateString(languageTag, { day: "numeric", month: "long", year: "numeric" })
