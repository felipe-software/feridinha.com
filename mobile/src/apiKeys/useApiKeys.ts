import { useEffect, useState } from "react"
import { sendJson } from "@/api/sendJson"
import { VisibleError } from "@/api/VisibleError"
import { messages } from "@/i18n"

export const MIN_KEY_NAME = 3
export const MAX_KEY_NAME = 30

export type ApiKey = { id: string; name: string; secret: string; tag: string | null; createdAt: string }

export const useApiKeys = () => {
    const [keys, setKeys] = useState<ApiKey[]>()
    const [hasError, setHasError] = useState(false)

    const load = async () => {
        setHasError(false)
        try {
            setKeys(await sendJson<ApiKey[]>("GET", "api-key/list"))
        } catch {
            setHasError(true)
        }
    }

    useEffect(() => {
        load()
    }, [])

    const create = async (name: string, tag?: string) => {
        if (name.length < MIN_KEY_NAME) throw new VisibleError(messages.shortKeyName)
        const key = await sendJson<ApiKey>("POST", "api-key/create", { name, tag })
        setKeys((current = []) => [...current, key])
        return key
    }

    const remove = async (id: string) => {
        await sendJson("DELETE", `api-key/${id}`)
        setKeys((current) => current?.filter((key) => key.id !== id))
    }

    return { keys, hasError, load, create, remove }
}
