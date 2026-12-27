import { readJson } from "@/api/readJson"
import { getToken } from "@/auth/session"
import { API_URL } from "@/config"
import { endSession } from "@/history/store"
import { languageTag } from "@/i18n"

export const deleteAccount = async () => {
    const response = await fetch(`${API_URL}/account`, {
        method: "DELETE",
        headers: { "Accept-Language": languageTag, Authorization: `Bearer ${getToken()}` },
    })
    const body = await readJson<{ success: boolean }>(response)
    if (!body.success) throw new Error("The account was not deleted")
    endSession()
}
