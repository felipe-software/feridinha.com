import { Android } from "nitro-core"
import type { View } from "nitro-ui-renderer/hybrids"
import type { PhotoDeck } from "./PhotoDeck.nitro"

export * from "#nitro/PhotoStrip"

@Android({ language: "kotlin", implementation: { className: "HybridPhotoStrip" } })
export declare class PhotoStrip extends View {
    public constructor()

    deck?: PhotoDeck
}
