import { requireNativeModule } from "expo"

export type VideoFrame = { uri: string; duration: number }

type ShareSheetModule = {
    canAddTile: boolean
    addTile: () => void
    openClipboard: () => void
    openSheet: (sharedText: string) => void
    openApp: () => void
    copyFile: (uri: string) => void
    readVideoFrame: (source: string, name: string) => Promise<VideoFrame>
    openLogin: (url: string) => Promise<string | null>
    openGoogleLogin: (clientId: string, nonce: string) => Promise<string | null>
    openDiscordLogin: (url: string) => Promise<string | null>
}

export default requireNativeModule<ShareSheetModule>("ShareSheet")
