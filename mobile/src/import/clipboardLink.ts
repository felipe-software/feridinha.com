import { getStringAsync } from "expo-clipboard"

const ATTEMPTS = 10
const RETRY_DELAY = 100

export const readClipboard = async () => {
    for (let attempt = 0; attempt < ATTEMPTS; attempt++) {
        const text = await getStringAsync()
        if (text) return text
        await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY))
    }
    return ""
}
