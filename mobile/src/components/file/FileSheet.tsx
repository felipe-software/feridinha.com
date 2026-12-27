import { Reveal } from "app-controls"
import { useSafeAreaInsets, useViewSize, View } from "nitro-ui-renderer"
import { useCallback, useState } from "react"
import ActionRail from "@/components/file/ActionRail"
import FileActions, { type CopyTarget } from "@/components/file/FileActions"
import LimitPreview, { LIMIT_NUMBER_HEIGHT } from "@/components/file/LimitPreview"
import MediaPreview from "@/components/file/MediaPreview"
import RailButton from "@/components/file/RailButton"
import StatusIcon from "@/components/file/StatusIcon"
import StatusTitle from "@/components/file/StatusTitle"
import BottomSheet, { SHEET_MAX_WIDTH } from "@/components/sheet/BottomSheet"
import { useWindowSize } from "@/hooks/useWindowSize"
import { messages } from "@/i18n"
import loginIcon from "@/icons/solar/login-2-linear.svg"
import refreshIcon from "@/icons/solar/restart-linear.svg"
import type { FileState } from "@/import/types"
import { colors } from "@/theme/colors"
import { FILL } from "@/theme/layout"

const ICON_SIZE = 54
const HANDLE_SPACE = 32
const FOOTER_PADDING = 20
const MIN_PREVIEW_RATIO = 0.8
const TITLES = { loading: messages.loading, done: messages.done, limit: messages.limit, error: messages.error }

type Props = { state: FileState; onRetry: () => void; onLogin: () => void; onClosed: () => void }

const FileSheet = ({ state, onRetry, onLogin, onClosed }: Props) => {
    const insets = useSafeAreaInsets()
    const window = useWindowSize()
    const status = useViewSize()
    const rail = useViewSize()
    const [preview, setPreview] = useState<{ ratio?: number }>()
    const [copied, setCopied] = useState<CopyTarget>()
    const [hasActionError, setHasActionError] = useState(false)
    const [isOpen, setIsOpen] = useState(true)

    const showPreview = useCallback((ratio?: number) => setPreview({ ratio }), [])

    const canRetry = state.status === "error" && state.canRetry
    const isLimited = state.status === "limit"
    const isRevealed = isLimited || !!preview
    const isRailShown = canRetry || isRevealed
    const hasRail = canRetry || isLimited || state.status === "done"
    const actionProblem = hasActionError ? messages.actionError : undefined
    const problem = state.status === "error" ? state.message : actionProblem

    const statusHeight = status.size?.height ?? 0
    const railHeight = hasRail ? (rail.size?.height ?? 0) : 0
    const width = Math.min(window.width, SHEET_MAX_WIDTH)
    const maxHeight = window.height - insets.top - FOOTER_PADDING
    const bottomSpace = insets.bottom + FOOTER_PADDING
    const compactHeight = statusHeight && HANDLE_SPACE + statusHeight + bottomSpace
    const footerHeight = Math.max(statusHeight, railHeight) + bottomSpace
    const previewHeight = preview?.ratio ? width / Math.max(preview.ratio, MIN_PREVIEW_RATIO) : 0
    const mediaHeight = isLimited ? HANDLE_SPACE + LIMIT_NUMBER_HEIGHT + footerHeight : previewHeight
    const fullHeight = Math.min(maxHeight, Math.max(HANDLE_SPACE + footerHeight, mediaHeight))
    const sheetHeight = isRailShown ? fullHeight : compactHeight

    const footer = (
        <View
            layout={{
                flexDirection: "row",
                alignItems: "flex-end",
                gap: 12,
                paddingRight: 8,
                paddingLeft: FOOTER_PADDING,
                paddingBottom: bottomSpace,
            }}
        >
            <View ref={status.ref} isUserInteractionEnabled={false} layout={{ flex: 1, gap: 6 }}>
                <StatusIcon status={problem ? "error" : state.status} size={ICON_SIZE} />
                <StatusTitle
                    title={problem ?? TITLES[state.status]}
                    isLong={!!problem}
                    progress={state.status === "loading" ? state.progress : undefined}
                />
            </View>
            {hasRail && (
                <ActionRail isShown={isRailShown} contentRef={rail.ref}>
                    {state.status === "done" && (
                        <FileActions
                            file={state.file}
                            copied={copied}
                            onCopiedChange={setCopied}
                            onError={setHasActionError}
                        />
                    )}
                    {isLimited && (
                        <RailButton
                            color={colors.foreground}
                            iconColor={colors.purple}
                            icon={loginIcon}
                            label={messages.login}
                            onPress={onLogin}
                        />
                    )}
                    {canRetry && (
                        <RailButton color={colors.purple} icon={refreshIcon} label={messages.retry} onPress={onRetry} />
                    )}
                </ActionRail>
            )}
        </View>
    )

    return (
        <BottomSheet
            isOpen={isOpen}
            height={sheetHeight}
            maxHeight={maxHeight}
            onCloseRequest={() => setIsOpen(false)}
            onClosed={onClosed}
            footer={footer}
        >
            <Reveal
                isRevealed={isRevealed}
                originX={FOOTER_PADDING + ICON_SIZE / 2}
                originY={HANDLE_SPACE + ICON_SIZE / 2}
                layout={FILL}
            >
                {isLimited && (
                    <LimitPreview
                        width={width}
                        height={fullHeight}
                        footerHeight={footerHeight}
                        isShown={!!railHeight}
                    />
                )}
                {state.status === "done" && (
                    <MediaPreview
                        file={state.file}
                        height={Math.min(mediaHeight || maxHeight, fullHeight)}
                        sheetHeight={fullHeight}
                        footerHeight={footerHeight}
                        onReady={showPreview}
                    />
                )}
            </Reveal>
        </BottomSheet>
    )
}

export default FileSheet
