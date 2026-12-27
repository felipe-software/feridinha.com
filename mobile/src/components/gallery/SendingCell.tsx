import { StyledText, Touchable } from "app-controls"
import { Thumb } from "app-media"
import { View } from "nitro-ui-renderer"
import { useMemo } from "react"
import Icon from "@/components/ui/Icon"
import { getMediaKind } from "@/history/mediaKind"
import { messages } from "@/i18n"
import closeIcon from "@/icons/solar/close-linear.svg"
import refreshIcon from "@/icons/solar/restart-linear.svg"
import { dropSending, retrySending, useSending } from "@/sending/queue"
import { colors, fade } from "@/theme/colors"
import { FILL } from "@/theme/layout"

type Props = { id: string; size: number }

const SendingCell = ({ id, size }: Props) => {
    const sending = useSending(id)
    const uri = sending?.uri
    const extension = sending?.name.split(".").at(-1)
    const mimeType = sending?.mimeType
    const file = useMemo(
        () => (uri && mimeType ? { name: `${id}.${extension}`, kind: getMediaKind(mimeType), uri, label: messages.loading } : undefined),
        [extension, id, mimeType, uri],
    )
    if (!sending || !file) return <View layout={{ width: size, height: size }} style={{ background: colors.base }} />

    const { progress, error } = sending
    const percent = Math.round(Math.min(1, progress) * 100)
    const act = () => (error?.canRetry ? retrySending(id) : dropSending(id))
    const action = error?.canRetry ? messages.retry : messages.close
    const label = error ? `${error.message}. ${action}` : `${messages.loading}, ${percent}%`

    return (
        <Touchable
            role={error ? "button" : "group"}
            label={label}
            isDisabled={!error}
            ripple={colors.listMuted}
            onPress={act}
            layout={{ width: size, height: size, overflow: "hidden" }}
            style={{ background: colors.surface }}
        >
            <Thumb file={file} layout={FILL} />
            {error ? (
                <View
                    layout={{ ...FILL, alignItems: "center", justifyContent: "center", gap: 4, paddingHorizontal: 8 }}
                    style={{ background: fade(colors.baseDark, 0.75) }}
                >
                    <Icon image={error.canRetry ? refreshIcon : closeIcon} size={24} />
                    <StyledText
                        role="hidden"
                        text={error.message}
                        fontSize={12}
                        lineHeight={16}
                        maxScale={1.2}
                        lines={3}
                        isCentered
                    />
                </View>
            ) : (
                <View
                    layout={{ position: "absolute", top: 0, right: 0, bottom: 0, left: `${percent}%` }}
                    style={{ background: fade(colors.baseDark, 0.65) }}
                />
            )}
        </Touchable>
    )
}

export default SendingCell
