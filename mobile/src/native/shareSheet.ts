import { requireNativeModule } from "expo"

type ShareSheetModule = {
    canAddTile: boolean
    addTile: () => void
    openClipboard: () => void
    openSheet: (sharedText: string) => void
    openApp: () => void
    copyFile: (uri: string) => void
    openLogin: (url: string) => Promise<string | null>
}

export default requireNativeModule<ShareSheetModule>("ShareSheet")
