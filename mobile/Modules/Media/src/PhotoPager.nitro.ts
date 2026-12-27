import { Android } from "nitro-core"
import type { View } from "nitro-ui-renderer/hybrids"
import type { PhotoDeck } from "./PhotoDeck.nitro"

export * from "#nitro/PhotoPager"

@Android({ language: "kotlin", implementation: { className: "HybridPhotoPager" } })
export declare class PhotoPager extends View {
    public constructor()

    deck?: PhotoDeck
    topInset: number
    bottomInset: number
    onClosed?: () => void
}
