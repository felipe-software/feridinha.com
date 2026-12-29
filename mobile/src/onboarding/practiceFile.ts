import { Device } from "app-device"
import { Transfers } from "app-transfers"
import { SITE_URL } from "@/config"
import { isPortuguese, messages } from "@/i18n"
import type { SavedFile } from "@/import/types"

const MIME_TYPE = "image/png"
const ENGLISH = Device.appName === "The Little F" ? "en-little-f" : "en"
const NAME = `practice-${isPortuguese ? "pt" : ENGLISH}.png`

export const sharePracticeFile = () => Transfers.shareAsset(`practice/${NAME}`, MIME_TYPE, messages.onboardingChoose)

export const isPracticeFile = (uri: string) => uri.endsWith(`/${NAME}`)

export const getPracticeFile = (uri: string): SavedFile => ({
    url: `${SITE_URL}/app/${NAME}`,
    uri,
    name: NAME,
    mimeType: MIME_TYPE,
})
