import { Button } from "@/components/Button"
import { ButtonIcon } from "@/components/ButtonIcon"
import { originIcons } from "@/components/dashboard/originIcons"
import Tooltip from "@/components/Tooltip"
import useMediaUrl from "@/hooks/useMediaUrl"
import { Upload } from "@/hooks/useUserDataStore"
import { cdnUrl, formatFileSize } from "@/utils"
import { useFormatter, useTranslations } from "next-intl"
import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from "react"
import { DivProps, ImgProps, VideoProps } from "react-html-props"
import { LuCheck } from "react-icons/lu"
import { useInView } from "react-intersection-observer"
import styled from "styled-components"

const Container = styled.div`
    position: relative;
    --grey: #cccccc16;
    /* px floor: the root font drops to 12px on small screens and blurs the icons */
    --control-size: max(1.75rem, 28px);
    --control-icon-size: max(1.25rem, 20px);
    background-image: linear-gradient(45deg, var(--grey) 25%, transparent 25%),
        linear-gradient(-45deg, var(--grey) 25%, transparent 25%),
        linear-gradient(45deg, transparent 75%, var(--grey) 75%),
        linear-gradient(-45deg, transparent 75%, var(--grey) 75%);
    background-size: 16px 16px;
    background-position: 0 0, 0 8px, 8px -8px, -8px 0px;
    background-color: var(--base);

    position: relative;
    display: flex;
    width: 100%;
    aspect-ratio: 1/1;
    outline: 2px solid #00000000;
    transition: all 0.2s;

    .preview:not(audio) {
        height: 100%;
        object-fit: cover;
    }

    &.invalid-type {
        /* background-color: var(--dracula-base); */
        padding: 0.5rem;

        p {
            display: flex;
            flex-direction: column;
            gap: 0.5rem;
            margin: auto;
        }
    }
    &.audio {
        display: flex;
        justify-content: center;
        align-items: center;
    }

    border-radius: 0.25rem;

    overflow: hidden;

    &::before {
        position: absolute;
        content: "";
        width: 100%;
        height: 100%;
        inset: 0;
        border-radius: inherit;
        background-color: rgba(149, 128, 255, 0.301);
        pointer-events: none;

        opacity: 0;
        transition: opacity 0.2s;
        backdrop-filter: blur(2px) brightness(0.5) grayscale(0.5);
        /* z-index: -1; */
        visibility: hidden;
        pointer-events: none;
    }

    &[aria-selected="true"]::before {
        opacity: 1;
        visibility: visible;
        /* z-index: 1; */
    }

    &[aria-selected="true"]::after {
        background: var(--purple-gradient);
    }

    &[aria-selected="true"] .file-data {
        opacity: 1;
    }

    a {
        color: var(--dracula-cyan);
    }

    p {
        color: var(--foreground);
    }

    position: relative;

    video {
        pointer-events: none; 

        &::-webkit-media-controls {
            display: none;
        }

        &::-webkit-media-controls {
            display: none !important;
        }

        &::-webkit-media-controls-enclosure {
            display: none !important;
        }
    }

    .file-data {
        position: absolute;
        bottom: 0;

        display: flex;
        flex-wrap: wrap;
        gap: 0.25rem;

        background-color: rgba(0, 0, 0, 0.5);
        backdrop-filter: blur(5px);
        opacity: 0;
        transition: 0.15s;
        font-size: 0.8rem;
        justify-content: flex-start;
        /* pointer-events: all; */
        /* z-index: 2; */
    }

    .center-content {
        position: absolute;
        margin: auto;
        display: flex;
        width: 100%;
        height: 100%;
        justify-content: center;
        align-items: center;
        opacity: 0;
        transition: opacity 0.2s;
        pointer-events: none;

        button {
            display: flex;
            background-color: #0000009e;
            border-radius: 0.5rem;
            backdrop-filter: blur(5px);
            pointer-events: auto;

            span {
                font-size: 1.5rem;
            }
        }
    }

    & > *:not(.checkbox-wrapper, .origin-badge) {
        width: 100%;
    }

    .origin-badge,
    .checkbox-wrapper .checkbox {
        display: flex;
        align-items: center;
        justify-content: center;
        width: var(--control-size);
        height: var(--control-size);
        padding: 0;
        border-radius: var(--border-radius-s);
        background-color: var(--base-dark);
    }

    .origin-badge {
        position: absolute;
        top: 0.5rem;
        right: 0.5rem;
        box-shadow: 0 0 0 0.0625rem var(--dracula-gray);
        color: var(--foreground);
        pointer-events: none;

        svg {
            width: var(--control-icon-size);
            height: var(--control-icon-size);
        }
    }

    .checkbox-wrapper {
        position: absolute;
        display: flex;
        top: 0.5rem;
        left: 0.5rem;
        width: fit-content;

        .checkbox {
            z-index: 2;
            border: max(0.125rem, 2px) solid var(--foreground);
            box-shadow: 0 0 0 0.0625rem var(--base-dark);

            &:hover {
                border-color: var(--purple-gradient);
            }

            &:focus-visible {
                outline: 0.125rem solid var(--foreground);
                outline-offset: 0.125rem;
            }

            svg {
                width: max(1rem, 16px);
                height: max(1rem, 16px);
                opacity: 0;
                transform: scale(0);
                transition: 0.2s;
                stroke-width: 3;
            }
            transition: 0.2s;
        }
    }

    &[aria-selected="true"] .checkbox-wrapper .checkbox {
        background-color: var(--purple-gradient);
        border-color: var(--purple-gradient);

        svg {
            transform: scale(1);
            opacity: 1;
        }
    }

    &:hover {
        .file-data {
            opacity: 1;
        }

        .center-content {
            opacity: 1;
        }
    }
`

export const getFileType = (mimeType: string) => {
    let type = mimeType.split("/")[0]
    const isVideo =
        mimeType.includes("mp4") ||
        mimeType.includes("mkv") ||
        mimeType.includes("mov")

    if (isVideo) {
        type = "video"
    }

    if (type !== "image" && type !== "video" && type !== "audio") {
        return "invalid"
    }

    return type
}

export const getUploadType = ({ mimeType, storage }: Pick<Upload, "mimeType" | "storage">) =>
    storage === "LARGE" ? "invalid" : getFileType(mimeType)

export const getUnavailableMessage = ({ storage }: Pick<Upload, "storage">) =>
    storage === "LARGE" ? "previewLargeFile" : "previewUnavailableInline"

export const FilePreviewGrid = ({
    upload,
    autoplay,
    imageProps,
    videoProps,
    handleInspect,
    shouldHideData,
    index,
    handleSelect,
    ...rest
}: {
    upload: Upload
    autoplay?: boolean
    imageProps?: ImgProps
    videoProps?: VideoProps
    handleInspect?: () => void
    shouldHideData?: boolean
    index: number
    handleSelect: (name: string) => void
} & DivProps) => {
    const { ref: inViewRef, inView } = useInView()
    const tAlbum = useTranslations("Album")
    const tDashboard = useTranslations("Dashboard")
    const format = useFormatter()
    const [canRender, setCanRender] = useState(false)
    const [hasLoaded, setHasLoaded] = useState(false)
    const clickRef = useRef<{ startX: number; startY: number } | null>(null)
    const videoRef = useRef<HTMLVideoElement>(null)

    const type = useMemo(() => getUploadType(upload), [upload])
    const url = useMemo(() => `${cdnUrl}/${upload.name}`, [upload.name])
    const mediaUrl = useMediaUrl(upload)
    const OriginIcon = upload.origin && originIcons[upload.origin]

    useEffect(() => {
        if ((inView && !canRender && hasLoaded) || type === "invalid") {
            setCanRender(true)
        }
    }, [inView, canRender, hasLoaded, type])

    const handleInspectClick = useCallback(() => {
        if (handleInspect) handleInspect()
    }, [handleInspect])

    const handleCheckboxClick: React.MouseEventHandler<unknown> =
        useCallback(() => {
            handleSelect(upload.name)
        }, [upload.name])

    const checkIcon = useMemo(() => <LuCheck />, [])

    const handlePointerDown = useCallback((e: React.PointerEvent<unknown>) => {
        clickRef.current = { startX: e.clientX, startY: e.clientY }
    }, [])

    const handlePointerUp = useCallback((e: React.PointerEvent<unknown>) => {
        if (clickRef.current) {
            const { startX, startY } = clickRef.current
            const xDiff = Math.abs(e.clientX - startX)
            const yDiff = Math.abs(e.clientY - startY)
            if (xDiff < 5 && yDiff < 5) {
                handleSelect(upload.name)
            }
        }

        clickRef.current = null
    }, [])

    const handleVideoPlayback = useCallback(
        (action: "play" | "pause") => () => {
            if(!videoRef.current) return
            if (action === "play") {
                videoRef.current.controls = true
                videoRef.current.play()
            } else {
                videoRef.current.controls = false
                videoRef.current.pause()
            }
        },
        []
    )

    const preview = (
        <Fragment key="preview">
            {type === "image" && (
                <img
                    src={mediaUrl}
                    alt={upload.name}
                    className={`preview ${
                        hasLoaded ? "loaded" : "loading"
                    }`}
                    draggable={false}
                    {...imageProps}
                    onLoad={() => setHasLoaded(true)}
                    loading="lazy"
                    // onClick={handleCheckboxClick}
                    onPointerDown={handlePointerDown}
                    onPointerUp={handlePointerUp}
                />
            )}

            {type === "video" && (
                <video
                    src={mediaUrl}
                    controls={false}
                    className="preview"
                    autoPlay={false}
                    draggable={false}
                    onLoadStart={() => setHasLoaded(true)}
                    {...videoProps}
                    onPointerDown={handlePointerDown}
                    onPointerUp={handlePointerUp}
                    onMouseEnter={handleVideoPlayback("play")}
                    onMouseLeave={handleVideoPlayback("pause")}
                    muted={true}
                    // preload="metadata"
                    
                    ref={videoRef}
                />
            )}

            {type === "audio" && (
                <audio
                    src={mediaUrl}
                    controls
                    className="preview"
                    autoPlay={false}
                    draggable={false}
                    onLoadStart={() => setHasLoaded(true)}
                    {...videoProps}
                    onPointerDown={handlePointerDown}
                    onPointerUp={handlePointerUp}
                />
            )}
        </Fragment>
    )

    if (!canRender)
        return (
            <Container
                {...rest}
                ref={inViewRef}
                children={inView && preview}
            />
        )

    return (
        // @ts-ignore
        <Container
            {...rest}
            className={`${rest.className} ${
                type === "invalid" ? "invalid-type" : ""
            } ${type}`}
            draggable={false}
            onClick={(e) => {
                e.stopPropagation()
            }}
        >
            {type === "invalid" && (
                <p draggable={false}>
                    {tAlbum(getUnavailableMessage(upload))} {`(${upload.mimeType}) `}
                    <a href={url} target="_blank" rel="noopener noreferrer">
                        {tAlbum("openLink")}
                    </a>
                </p>
            )}
            {!shouldHideData && (
                <div className="file-data">
                    <a
                        className="title"
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        {upload.name}
                    </a>
                    <p className="size">{formatFileSize(upload.size)}</p>
                    <p>
                        {format.dateTime(new Date(upload.createdAt), {
                            day: "2-digit",
                            month: "2-digit",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                            hour12: false,
                        })}
                    </p>
                </div>
            )}
            {handleInspect && type !== "invalid" && (
                <div
                    className="center-content"
                    onClick={(e) => e.stopPropagation()}
                >
                    <ButtonIcon
                        icon="visibility"
                        onClick={handleInspectClick}
                        activeColor="transparent"
                        background="transparent"
                        activeForeground="var(--foreground)"
                        scaleHover={1.25}
                    />
                </div>
            )}
            {preview}
            {OriginIcon && (
                <div
                    className="origin-badge"
                    role="img"
                    aria-label={tDashboard(`uploadFilters.${upload.origin!}`)}
                >
                    <OriginIcon aria-hidden="true" />
                </div>
            )}
            <Tooltip content={tDashboard("selectFile")}>
                <div className="checkbox-wrapper">
                    <Button
                        draggable={false}
                        icon={checkIcon}
                        onClick={handleCheckboxClick}
                        variant="purple"
                        size="slim"
                        className="checkbox"
                        aria-label={tDashboard("selectFile")}
                    />
                </div>
            </Tooltip>
        </Container>
    )
}
