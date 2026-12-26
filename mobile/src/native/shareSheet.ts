import { requireNativeModule } from "expo"

type ShareSheetModule = {
    canAddTile: boolean
    addTile: () => void
    openClipboard: () => void
}

export default requireNativeModule<ShareSheetModule>("ShareSheet")
