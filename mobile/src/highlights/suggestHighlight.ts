import { sendJson } from "@/api/sendJson"

export const suggestHighlight = (name: string, isNameHidden: boolean) =>
    sendJson("POST", "highlight/suggest", { name, isNameHidden })
