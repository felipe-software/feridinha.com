import { Device } from "app-device"

const ATTEMPTS = 10
const RETRY_DELAY = 100

export const readClipboard = async () => {
    for (let attempt = 0; attempt < ATTEMPTS; attempt++) {
        const text = Device.readClipboard()
        if (text) return text
        await new Promise<void>((resolve) => setTimeout(resolve, RETRY_DELAY))
    }
    return ""
}
