import { useCallback, useEffect, useLayoutEffect, useMemo, useState } from "react"
import { ToastAndroid, useWindowDimensions, View } from "react-native"
import Animated, { interpolate, useAnimatedReaction, useAnimatedStyle } from "react-native-reanimated"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import Transition, { useScreenAnimation } from "react-native-screen-transitions"
import type { BlankStackScreenProps } from "react-native-screen-transitions/react-navigation"
import { scheduleOnRN } from "react-native-worklets"
import DeleteSheet from "@/components/photo/DeleteSheet"
import DetailsSheet from "@/components/photo/DetailsSheet"
import PhotoActions from "@/components/photo/PhotoActions"
import PhotoChrome from "@/components/photo/PhotoChrome"
import PhotoHeader from "@/components/photo/PhotoHeader"
import PhotoPager from "@/components/photo/PhotoPager"
import PhotoStrip, { STRIP_STEP } from "@/components/photo/PhotoStrip"
import VideoControls from "@/components/photo/VideoControls"
import { deleteUpload } from "@/history/deleteUpload"
import { getMediaKind } from "@/history/mediaKind"
import type { Upload } from "@/history/types"
import { messages } from "@/i18n"
import type { Routes } from "@/navigation/routes"
import { PHOTO_BOUNDARY, type PhotoMeta } from "@/photo/animatePhoto"
import { useMediaRatio } from "@/photo/mediaRatios"
import { nextFrame } from "@/photo/nextFrame"
import { getOpenPhoto, setPhotoCell, usePhotoCell } from "@/photo/openPhoto"
import {
    CHROME_GAP,
    getCenterSquare,
    getFullFrame,
    getPhotoFrame,
    getTurnedRatio,
    type Screen,
} from "@/photo/photoFrame"
import { useFollowedCell } from "@/photo/useFollowedCell"
import { usePhotoPlayer } from "@/photo/usePhotoPlayer"
import { usePhotoScroll } from "@/photo/usePhotoScroll"

const CHROME_START = 0.7
const CHROME_DRAG = 0.1

type Props = BlankStackScreenProps<Routes, "Photo">

const PhotoScreen = ({ navigation }: Props) => {
    const { width, height } = useWindowDimensions()
    const { top, bottom } = useSafeAreaInsets()
    const screen = useMemo<Screen>(() => ({ width, height, top, bottom }), [width, height, top, bottom])

    const [{ name: firstName, uploads: firstUploads, findCell }] = useState(getOpenPhoto)
    const [uploads, setUploads] = useState(firstUploads)
    const [isOpen, setIsOpen] = useState(false)
    const [isClean, setIsClean] = useState(false)
    const [zoomedName, setZoomedName] = useState<string>()
    const [turned, setTurned] = useState({ name: firstName, quarters: 0 })
    const [hasToggled, setHasToggled] = useState(false)
    const [sheet, setSheet] = useState<"details" | "delete">()
    const [deletingName, setDeletingName] = useState<string>()

    const [firstIndex] = useState(() =>
        Math.max(
            0,
            firstUploads.findIndex(({ name }) => name === firstName),
        ),
    )
    const photos = usePhotoScroll({
        firstIndex,
        count: uploads.length,
        pageWidth: width,
        stripStep: STRIP_STEP,
    })
    const index = Math.min(photos.index, uploads.length - 1)
    const upload = uploads[index]!
    const kind = getMediaKind(upload.mimeType)
    const isFile = kind === "file"
    const quarters = turned.name === upload.name ? turned.quarters : 0
    const ratio = getTurnedRatio(useMediaRatio(upload.name), quarters)
    const isZoomed = zoomedName === upload.name
    const isFramed = !isClean && !isFile
    const frame = isFramed ? getPhotoFrame(ratio, screen, kind) : getFullFrame(ratio, screen)
    const target = getCenterSquare(frame)

    const settled = uploads[Math.min(photos.settledIndex, uploads.length - 1)]!
    const distance = Math.abs(photos.index - photos.settledIndex)
    const isInView = photos.isScrubbing ? distance === 0 : distance <= 1
    const isPlaying = isOpen && isInView && getMediaKind(settled.mimeType) === "video"
    const playingName = isPlaying ? settled.name : undefined
    const { player, isMuted, toggleMuted } = usePhotoPlayer(playingName)

    const isTouched = isZoomed || quarters !== 0
    const hasCell = !!usePhotoCell()
    useFollowedCell(upload, findCell, photos.isScrubbing)

    useLayoutEffect(() => {
        const meta: PhotoMeta = { hasCell: hasCell && !photos.isScrubbing, isLikeCell: !isTouched && !isFile }
        navigation.setOptions({ gestureEnabled: !isTouched, meta })
    }, [hasCell, isFile, isTouched, navigation, photos.isScrubbing])

    const animation = useScreenAnimation()
    useAnimatedReaction(
        () => animation.value.current.settled === 1 && animation.value.current.progress > CHROME_START,
        (isSettled) => {
            if (isSettled) scheduleOnRN(setIsOpen, true)
        },
    )

    const chromeStyle = useAnimatedStyle(() => {
        const { progress, gesture } = animation.value.current
        const openness = interpolate(progress, [CHROME_START, 1], [0, 1], "clamp")
        const stillness = interpolate(Math.abs(gesture.normY), [0, CHROME_DRAG], [1, 0], "clamp")
        return { opacity: openness * stillness }
    })

    const close = () => {
        if (navigation.isFocused()) navigation.goBack()
    }

    const showChrome = useCallback((isShown: boolean) => {
        setHasToggled(true)
        setIsClean(!isShown)
    }, [])

    const toggleChrome = useCallback(() => showChrome(isClean), [isClean, showChrome])

    const changeZoomed = useCallback(
        (name: string, next: boolean) => {
            setZoomedName(next ? name : undefined)
            showChrome(!next)
        },
        [showChrome],
    )

    const changeTurned = useCallback((name: string, next: number) => {
        if (next) setTurned({ name, quarters: next })
        else setTurned((current) => (current.name === name ? { name, quarters: 0 } : current))
    }, [])

    useEffect(() => {
        if (zoomedName && !isZoomed) changeZoomed(zoomedName, false)
    }, [changeZoomed, isZoomed, zoomedName])

    const remove = async () => {
        setDeletingName(upload.name)
        try {
            await deleteUpload(upload)
            if (uploads.length === 1) {
                setPhotoCell(undefined)
                await nextFrame()
                return close()
            }
            setUploads((others) => others.filter(({ name }) => name !== upload.name))
        } catch {
            ToastAndroid.show(messages.deleteError, ToastAndroid.SHORT)
        } finally {
            setDeletingName(undefined)
        }
    }

    return (
        <View accessibilityViewIsModal className="absolute inset-0">
            <PhotoPager
                ref={photos.pager}
                uploads={uploads}
                index={index}
                firstIndex={firstIndex}
                screen={screen}
                player={player}
                playingName={playingName}
                isFramed={!isClean}
                isAnimated={hasToggled}
                onScroll={photos.onPagerScroll}
                onTurn={changeTurned}
                onZoomedChange={changeZoomed}
                onTap={toggleChrome}
            />
            <Transition.Boundary
                id={PHOTO_BOUNDARY}
                pointerEvents="none"
                style={{
                    position: "absolute",
                    left: target.x,
                    top: target.y,
                    width: target.width,
                    height: target.height,
                }}
            />
            <Animated.View pointerEvents="box-none" className="absolute inset-0" style={chromeStyle}>
                <PhotoChrome isShown={isOpen && !isClean}>
                    <PhotoHeader
                        top={top}
                        isDeleting={!!deletingName}
                        onBack={close}
                        onDetails={() => setSheet("details")}
                        onDelete={() => setSheet("delete")}
                    />
                    <View
                        pointerEvents="box-none"
                        className="absolute inset-x-0 bottom-0"
                        style={{ gap: CHROME_GAP, paddingBottom: bottom + CHROME_GAP }}
                    >
                        {playingName === upload.name && (
                            <VideoControls
                                key={`video-${upload.name}`}
                                player={player}
                                isMuted={isMuted}
                                onToggleMuted={toggleMuted}
                            />
                        )}
                        <PhotoStrip
                            ref={photos.strip}
                            uploads={uploads}
                            position={photos.position}
                            firstIndex={firstIndex}
                            screenWidth={width}
                            onSelect={photos.select}
                            onScroll={photos.onStripScroll}
                        />
                        <PhotoActions key={`actions-${upload.name}`} upload={upload} />
                    </View>
                </PhotoChrome>
            </Animated.View>
            {sheet === "details" && <DetailsSheet upload={upload} onClosed={() => setSheet(undefined)} />}
            {sheet === "delete" && (
                <DeleteSheet upload={upload} onDelete={remove} onClosed={() => setSheet(undefined)} />
            )}
        </View>
    )
}

export default PhotoScreen
