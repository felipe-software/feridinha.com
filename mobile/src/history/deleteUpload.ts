import { getRequestHeaders } from "@/auth/requestHeaders"
import { getToken } from "@/auth/session"
import { API_URL } from "@/config"
import { getHistory, refreshHistory, removeUpload } from "@/history/store"
import type { Upload } from "@/history/types"

const findDeleteCode = async (name: string) => {
    await refreshHistory()
    return getHistory()?.uploads.find((upload) => upload.name === name)?.deleteCode
}

export const deleteUpload = async ({ name, deleteCode }: Upload) => {
    const code = deleteCode ?? (await findDeleteCode(name))
    if (!code) throw new Error("The upload has no delete code")

    const response = await fetch(`${API_URL}/upload/${encodeURIComponent(code)}`, {
        method: "DELETE",
        headers: getRequestHeaders(await getToken()),
    })
    const body: { success: boolean } = await response.json()
    if (!body.success) throw new Error("The upload was not deleted")
    removeUpload(name)
}
