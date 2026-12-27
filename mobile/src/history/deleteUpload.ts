import { readJson } from "@/api/readJson"
import { getToken } from "@/auth/session"
import { API_URL } from "@/config"
import { getHistory, refreshHistory, removeUpload } from "@/history/store"
import type { Upload } from "@/history/types"
import { languageTag } from "@/i18n"

const findDeleteCode = async (name: string) => {
    await refreshHistory()
    return getHistory()?.uploads.find((upload) => upload.name === name)?.deleteCode
}

export const deleteUpload = async ({ name, deleteCode }: Upload) => {
    const code = deleteCode ?? (await findDeleteCode(name))
    if (!code) throw new Error("The upload has no delete code")

    const token = getToken()
    const response = await fetch(`${API_URL}/upload/${encodeURIComponent(code)}`, {
        method: "DELETE",
        headers: { "Accept-Language": languageTag, ...(token && { Authorization: `Bearer ${token}` }) },
    })
    const body = await readJson<{ success: boolean }>(response)
    if (!body.success) throw new Error("The upload was not deleted")
    removeUpload(name)
}
