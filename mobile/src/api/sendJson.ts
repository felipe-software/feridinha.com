import { readJson } from "@/api/readJson"
import { getToken } from "@/auth/session"
import { API_URL } from "@/config"
import { languageTag } from "@/i18n"

type Answer<Data> = { success: true; data: Data } | { success: false }

export const sendJson = async <Data>(method: "POST" | "PATCH", path: string, content: object): Promise<Data> => {
    const token = getToken()
    const response = await fetch(`${API_URL}/${path}`, {
        method,
        headers: {
            "Accept-Language": languageTag,
            "Content-Type": "application/json",
            ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: JSON.stringify(content),
    })
    const answer = await readJson<Answer<Data>>(response)
    if (!answer.success) throw new Error(`The request to ${path} failed`)
    return answer.data
}
