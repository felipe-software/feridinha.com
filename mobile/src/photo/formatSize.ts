import { languageTag } from "@/i18n"

const BYTES_PER_KB = 1024
const BYTES_PER_MB = 1024 * BYTES_PER_KB
const ONE_DECIMAL = { minimumFractionDigits: 1, maximumFractionDigits: 1 }

export const formatSize = (size: number) => {
    if (size < BYTES_PER_MB) return `${Math.ceil(size / BYTES_PER_KB).toLocaleString(languageTag)} KB`
    return `${(size / BYTES_PER_MB).toLocaleString(languageTag, ONE_DECIMAL)} MB`
}
