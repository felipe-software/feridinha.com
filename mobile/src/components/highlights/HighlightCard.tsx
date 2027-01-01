import { StyledText, Touchable } from "app-controls"
import { Picture, Video } from "app-media"
import { useSafeAreaInsets, View } from "nitro-ui-renderer"
import LikeButton from "@/components/highlights/LikeButton"
import type { Highlight } from "@/highlights/types"
import { getMediaKind } from "@/history/mediaKind"
import { getUploadUrl } from "@/history/uploadUrl"
import { useWindowSize } from "@/hooks/useWindowSize"
import { messages } from "@/i18n"
import { colors, fade } from "@/theme/colors"
import { FILL } from "@/theme/layout"

const SIDE = 16
const SHADE_HEIGHT = 150
const HERO_RATIO = 0.8

export const HERO_SPACE = 20
export const getHeroHeight = (width: number) => width / HERO_RATIO

type Props = { highlight: Highlight; isHero?: boolean; onOpen: () => void }

const HighlightCard = ({ highlight: { name, mimeType, credit }, isHero = false, onOpen }: Props) => {
    const { top } = useSafeAreaInsets()
    const { width } = useWindowSize()
    const kind = getMediaKind(mimeType)
    const Media = kind === "video" ? Video : Picture
    const sender = credit ? messages.sentBy(credit) : messages.sentByCommunity
    const side = isHero ? 0 : SIDE
    const height = isHero ? getHeroHeight(width) : width - side * 2

    return (
        <View layout={{ paddingHorizontal: side, paddingBottom: isHero ? HERO_SPACE : 12 }}>
            <View
                layout={{ height, overflow: "hidden" }}
                style={{ background: colors.surface, cornerRadius: isHero ? 0 : 18 }}
            >
                <Media uri={getUploadUrl(name)} layout={FILL} />
                <Touchable
                    role="button"
                    label={`${messages[kind]}, ${sender}`}
                    ripple={colors.ripple}
                    onPress={onOpen}
                    layout={FILL}
                />
                {isHero && (
                    <View
                        isUserInteractionEnabled={false}
                        layout={{ position: "absolute", top: 0, right: 0, left: 0, height: top * 2 }}
                        style={{
                            background: {
                                type: "linear-gradient",
                                colors: [fade(colors.baseDark, 0.7), fade(colors.baseDark, 0)],
                            },
                        }}
                    />
                )}
                <View
                    isUserInteractionEnabled={false}
                    layout={{ position: "absolute", right: 0, bottom: 0, left: 0, height: SHADE_HEIGHT }}
                    style={{
                        background: {
                            type: "linear-gradient",
                            colors: [fade(colors.baseDark, 0), fade(colors.baseDark, isHero ? 1 : 0.9)],
                        },
                    }}
                />
                <View
                    layout={{
                        position: "absolute",
                        right: 0,
                        bottom: 0,
                        left: 0,
                        flexDirection: "row",
                        alignItems: isHero ? "flex-end" : "center",
                        gap: 12,
                        paddingHorizontal: isHero ? SIDE : 12,
                        paddingBottom: isHero ? 0 : 12,
                    }}
                >
                    <View layout={{ flex: 1, gap: 4 }}>
                        {isHero && (
                            <StyledText
                                role="header"
                                text={messages.todayHighlight}
                                weight={800}
                                fontSize={30}
                                lineHeight={32}
                                tracking={-1}
                                maxScale={1.2}
                            />
                        )}
                        <StyledText text={sender} fontSize={15} lineHeight={20} maxScale={1.3} lines={1} />
                    </View>
                    <LikeButton name={name} />
                </View>
            </View>
        </View>
    )
}

export default HighlightCard
