import { registerView, viewPropsSetters, type SharedViewProps } from "nitro-ui-renderer"
import type { MediaFile } from "./MediaFile"
import type { PhotoDeck } from "./PhotoDeck.nitro"
import { PhotoPager as PhotoPagerView } from "./PhotoPager.nitro"
import { PhotoStrip as PhotoStripView } from "./PhotoStrip.nitro"
import { Picture as PictureView } from "./Picture.nitro"
import { Thumb as ThumbView } from "./Thumb.nitro"
import { Video as VideoView } from "./Video.nitro"

type LeafProps = Omit<SharedViewProps, "children">

export type ThumbProps = LeafProps & {
    file: MediaFile
    group?: string
    hasDuration?: boolean
    attempt?: number
    isSelected?: boolean
    onPress?: () => void
    onLongPress?: () => void
}

export type PictureProps = LeafProps & {
    uri: string
    isPixelArt?: boolean
    onReady?: (ratio: number) => void
    onFail?: () => void
}

export type VideoProps = LeafProps & { uri: string; onReady?: (ratio: number) => void }
export type PhotoStripProps = LeafProps & { deck: PhotoDeck }

export type PhotoPagerProps = SharedViewProps & {
    deck: PhotoDeck
    topInset: number
    bottomInset: number
    onClosed: () => void
}

declare module "nitro-ui-renderer" {
    interface ViewDefinitionMap {
        Thumb: { view: ThumbView; props: ThumbProps }
        Picture: { view: PictureView; props: PictureProps }
        Video: { view: VideoView; props: VideoProps }
        PhotoPager: { view: PhotoPagerView; props: PhotoPagerProps }
        PhotoStrip: { view: PhotoStripView; props: PhotoStripProps }
    }
}

export const Thumb = registerView("Thumb", () => new ThumbView(), {
    ...viewPropsSetters,
    file: (view, file) => {
        view.file = file
    },
    group: (view, group) => {
        view.group = group
    },
    hasDuration: (view, hasDuration) => {
        view.hasDuration = hasDuration ?? false
    },
    attempt: (view, attempt) => {
        view.attempt = attempt ?? 0
    },
    isSelected: (view, isSelected) => {
        view.isSelected = isSelected ?? false
    },
    onPress: (view, onPress) => {
        view.onPress = onPress
    },
    onLongPress: (view, onLongPress) => {
        view.onLongPress = onLongPress
    },
})

export const Picture = registerView("Picture", () => new PictureView(), {
    ...viewPropsSetters,
    uri: (view, uri) => {
        view.uri = uri
    },
    isPixelArt: (view, isPixelArt) => {
        view.isPixelArt = isPixelArt ?? false
    },
    onReady: (view, onReady) => {
        view.onReady = onReady
    },
    onFail: (view, onFail) => {
        view.onFail = onFail
    },
})

export const Video = registerView("Video", () => new VideoView(), {
    ...viewPropsSetters,
    uri: (view, uri) => {
        view.uri = uri
    },
    onReady: (view, onReady) => {
        view.onReady = onReady
    },
})

export const PhotoPager = registerView("PhotoPager", () => new PhotoPagerView(), {
    ...viewPropsSetters,
    deck: (view, deck) => {
        view.deck = deck
    },
    topInset: (view, inset) => {
        view.topInset = inset
    },
    bottomInset: (view, inset) => {
        view.bottomInset = inset
    },
    onClosed: (view, onClosed) => {
        view.onClosed = onClosed
    },
})

export const PhotoStrip = registerView("PhotoStrip", () => new PhotoStripView(), {
    ...viewPropsSetters,
    deck: (view, deck) => {
        view.deck = deck
    },
})
