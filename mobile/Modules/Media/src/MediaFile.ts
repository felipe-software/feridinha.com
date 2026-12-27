import type { MediaKind } from "./MediaKind"

export type MediaFile = { name: string; kind: MediaKind; uri: string; thumb?: string; label: string }
