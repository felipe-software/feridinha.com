import { Android, type HybridObject } from "nitro-core"
import type { MediaFile } from "./MediaFile"
import type { Playback } from "./Playback"

export * from "#nitro/PhotoDeck"

@Android({ language: "kotlin", implementation: { className: "HybridPhotoDeck" } })
export declare class PhotoDeck extends HybridObject {
    public constructor(files: MediaFile[], index: number, group: string)

    readonly index: number
    onIndexChange?: (index: number) => void
    onSettle?: (name: string) => void
    onPlayback?: (playback: Playback) => void

    setFiles(files: MediaFile[]): void
    close(): void
    togglePlaying(): void
    toggleMuted(): void
    seek(progress: number): void
}
