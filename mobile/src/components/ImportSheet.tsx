import LoginIcon from "@expo/material-symbols/login.xml"
import RefreshIcon from "@expo/material-symbols/refresh.xml"
import { useCallback, useState } from "react"
import { BackHandler, useWindowDimensions, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { requestLogin } from "@/auth/loginRequest"
import ActionRail from "@/components/ActionRail"
import BottomSheet from "@/components/BottomSheet"
import FileActions, { type CopyTarget } from "@/components/FileActions"
import LimitPreview, { LIMIT_NUMBER_HEIGHT } from "@/components/LimitPreview"
import MediaPreview from "@/components/MediaPreview"
import RailButton from "@/components/RailButton"
import StatusIcon from "@/components/StatusIcon"
import StatusTitle from "@/components/StatusTitle"
import { useArea } from "@/hooks/useArea"
import { messages } from "@/i18n"
import { useImport } from "@/import/useImport"
import RevealView from "@/native/RevealView"
import shareSheet from "@/native/shareSheet"
import { isPracticeText } from "@/onboarding/practiceFile"
import { finishPractice } from "@/onboarding/step"
import { colors } from "@/theme"

const ICON_SIZE = 54
const HANDLE_SPACE = 32
const FOOTER_PADDING = 20
const MAX_WIDTH = 480
const MIN_PREVIEW_RATIO = 0.8

const ImportSheet = ({ sharedText }: { sharedText?: string }) => {
    const { state, retry } = useImport(sharedText)
    const insets = useSafeAreaInsets()
    const window = useWindowDimensions()
    const [statusArea, onStatusLayout] = useArea()
    const [railArea, onRailLayout] = useArea()
    const [preview, setPreview] = useState<{ ratio?: number }>()
    const [copied, setCopied] = useState<CopyTarget>()
    const [hasActionError, setHasActionError] = useState(false)
    const [isOpen, setIsOpen] = useState(true)

    const showPreview = useCallback((ratio?: number) => setPreview({ ratio }), [])

    const openLogin = () => {
        if (state.status !== "limit") return
        requestLogin(state.link)
        shareSheet.openApp()
    }

    const leave = () => {
        if (state.status === "done" && isPracticeText(sharedText)) finishPractice()
        BackHandler.exitApp()
    }

    const canRetry = state.status === "error" && state.canRetry
    const isLimited = state.status === "limit"
    const isRevealed = isLimited || !!preview
    const isRailShown = canRetry || isRevealed
    const actionProblem = hasActionError ? messages.actionError : undefined
    const problem = state.status === "error" ? state.message : actionProblem
    const status = problem ? "error" : state.status

    const statusHeight = statusArea?.height ?? 0
    const railHeight = railArea?.height ?? 0
    const width = Math.min(window.width, MAX_WIDTH)
    const maxHeight = window.height - insets.top - FOOTER_PADDING
    const bottomSpace = insets.bottom + FOOTER_PADDING
    const compactHeight = statusHeight && HANDLE_SPACE + statusHeight + bottomSpace
    const footerHeight = Math.max(statusHeight, railHeight) + bottomSpace
    const previewHeight = preview?.ratio ? width / Math.max(preview.ratio, MIN_PREVIEW_RATIO) : 0
    const mediaHeight = isLimited ? HANDLE_SPACE + LIMIT_NUMBER_HEIGHT + footerHeight : previewHeight
    const fullHeight = Math.min(maxHeight, Math.max(HANDLE_SPACE + footerHeight, mediaHeight))
    const sheetHeight = isRailShown ? fullHeight : compactHeight

    return (
        <BottomSheet
            isOpen={isOpen}
            height={sheetHeight}
            maxHeight={maxHeight}
            onCloseRequest={() => setIsOpen(false)}
            onClosed={leave}
            footer={
                <View
                    pointerEvents="box-none"
                    className="flex-row items-end gap-3 pr-2"
                    style={{ paddingLeft: FOOTER_PADDING, paddingBottom: bottomSpace }}
                >
                    <View pointerEvents="none" onLayout={onStatusLayout} className="flex-1 gap-1.5">
                        <StatusIcon status={status} size={ICON_SIZE} />
                        <StatusTitle
                            title={problem ?? messages[state.status]}
                            isLong={!!problem}
                            progress={state.status === "loading" ? state.progress : undefined}
                        />
                    </View>
                    {(canRetry || isLimited || state.status === "done") && (
                        <ActionRail isShown={isRailShown} onLayout={onRailLayout}>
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
                                    icon={LoginIcon}
                                    label={messages.login}
                                    onClick={openLogin}
                                />
                            )}
                            {canRetry && (
                                <RailButton
                                    color={colors.purple}
                                    icon={RefreshIcon}
                                    label={messages.retry}
                                    onClick={retry}
                                />
                            )}
                        </ActionRail>
                    )}
                </View>
            }
        >
            <RevealView
                isRevealed={isRevealed}
                originX={FOOTER_PADDING + ICON_SIZE / 2}
                originY={HANDLE_SPACE + ICON_SIZE / 2}
                className="absolute inset-0"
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
            </RevealView>
        </BottomSheet>
    )
}

export default ImportSheet
