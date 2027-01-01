import { readJson } from "@/api/readJson"
import { VisibleError } from "@/api/VisibleError"
import { getToken } from "@/auth/session"
import { API_URL } from "@/config"
import { languageTag } from "@/i18n"

type Answer<Data> = { success: true; data: Data } | { success: false; error?: string }

type Method = "GET" | "POST" | "PUT" | "PATCH" | "DELETE"

export const sendJson = async <Data>(method: Method, path: string, content?: object): Promise<Data> => {
    const token = getToken()
    const response = await fetch(`${API_URL}/${path}`, {
        method,
        headers: {
            "Accept-Language": languageTag,
            "Content-Type": "application/json",
            ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: content && JSON.stringify(content),
    })
    const answer = await readJson<Answer<Data>>(response)
    if (!answer.success) throw new VisibleError(answer.error)
    return answer.data
}
