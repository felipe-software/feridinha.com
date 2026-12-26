import LoginIcon from "@expo/material-symbols/login.xml"
import RefreshIcon from "@expo/material-symbols/refresh.xml"
import { useCallback, useState } from "react"
import { BackHandler, StyleSheet, useWindowDimensions, View, type LayoutChangeEvent } from "react-native"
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
import { messages } from "@/i18n"
import { useImport } from "@/import/useImport"
import RevealView from "@/native/RevealView"
import shareSheet from "@/native/shareSheet"
import { colors } from "@/theme"

const ICON_SIZE = 54
const HANDLE_SPACE = 32
const FOOTER_PADDING = 20
const MAX_WIDTH = 480

const useHeight = () => {
    const [height, setHeight] = useState(0)
    const onLayout = useCallback(({ nativeEvent }: LayoutChangeEvent) => setHeight(nativeEvent.layout.height), [])
    return [height, onLayout] as const
}

const ImportSheet = ({ sharedText }: { sharedText?: string }) => {
    const { state, retry } = useImport(sharedText)
    const insets = useSafeAreaInsets()
    const window = useWindowDimensions()
    const [statusHeight, onStatusLayout] = useHeight()
    const [railHeight, onRailLayout] = useHeight()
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

    const canRetry = state.status === "error" && state.canRetry
    const isLimited = state.status === "limit"
    const isRevealed = isLimited || !!preview
    const isRailShown = canRetry || isRevealed
    const actionProblem = hasActionError ? messages.actionError : undefined
    const problem = state.status === "error" ? state.message : actionProblem
    const status = problem ? "error" : state.status

    const width = Math.min(window.width, MAX_WIDTH)
    const maxHeight = window.height - insets.top - FOOTER_PADDING
    const bottomSpace = insets.bottom + FOOTER_PADDING
    const compactHeight = statusHeight && HANDLE_SPACE + statusHeight + bottomSpace
    const footerHeight = Math.max(statusHeight, railHeight) + bottomSpace
    const previewHeight = preview?.ratio ? width / preview.ratio : 0
    const mediaHeight = isLimited ? HANDLE_SPACE + LIMIT_NUMBER_HEIGHT + footerHeight : previewHeight
    const fullHeight = Math.min(maxHeight, Math.max(HANDLE_SPACE + footerHeight, mediaHeight))
    const sheetHeight = isRailShown ? fullHeight : compactHeight

    return (
        <BottomSheet
            isOpen={isOpen}
            height={sheetHeight}
            maxHeight={maxHeight}
            onCloseRequest={() => setIsOpen(false)}
            onClosed={BackHandler.exitApp}
            footer={
                <View pointerEvents="box-none" style={[styles.footer, { paddingBottom: bottomSpace }]}>
                    <View pointerEvents="none" onLayout={onStatusLayout} style={styles.status}>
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
                style={StyleSheet.absoluteFill}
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

const styles = StyleSheet.create({
    footer: { flexDirection: "row", alignItems: "flex-end", gap: 12, paddingLeft: FOOTER_PADDING, paddingRight: 8 },
    status: { flex: 1, gap: 6 },
})

export default ImportSheet
