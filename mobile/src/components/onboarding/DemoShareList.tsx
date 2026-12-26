import { Text, View } from "react-native"
import Animated from "react-native-reanimated"
import FeridinhaIcon from "@/components/FeridinhaIcon"
import Glyph from "@/components/Glyph"
import PersonTarget from "@/components/onboarding/PersonTarget"
import ShareTarget, { TARGET_SIZE } from "@/components/onboarding/ShareTarget"
import { messages } from "@/i18n"
import { glyphs } from "@/icons/glyphs"
import { colors } from "@/theme"
import { EASE } from "@/theme/motion"

const TARGET_WIDTH = 76
const PADDING = 10
const ROW_TOP = 206
const ICON_SIZE = 28
const MUTED_LOGO = { bar: colors.listGlyph, stem: colors.listMuted, hook: colors.listLogo }
const PEOPLE_APPS = [glyphs.whatsapp, glyphs.telegram, glyphs.messenger]
const APPS = [
    glyphs.whatsapp,
    glyphs.facebook,
    glyphs.messenger,
    glyphs.telegram,
    glyphs.gmail,
    glyphs.discord,
    glyphs.snapchat,
    glyphs.linkedin,
]

export const APP_ROW_CENTER = ROW_TOP + TARGET_SIZE / 2
export const MORE_BUTTON_INSET = PADDING + TARGET_WIDTH / 2

type Props = { width: number; hasMoreButton: boolean; isAtEnd: boolean }

const DemoShareList = ({ width, hasMoreButton, isAtEnd }: Props) => {
    const rowWidth = TARGET_WIDTH * (APPS.length + 1) + PADDING * 2
    const translateX = isAtEnd ? Math.min(0, width - rowWidth) : 0
    return (
        <>
            <View className="absolute inset-x-4 top-7.5 h-14 justify-center rounded-2xl bg-list-field px-4">
                <Text
                    allowFontScaling={false}
                    numberOfLines={1}
                    className="font-sans text-sm font-semibold text-list-text"
                >
                    instagram.com/reel/patinhos
                </Text>
            </View>
            <View className="absolute inset-x-2.5 top-27 flex-row justify-between">
                <ShareTarget tileClassName="rounded-full bg-list-tile">
                    <FeridinhaIcon size={36} pieceColors={MUTED_LOGO} />
                </ShareTarget>
                {PEOPLE_APPS.map((app) => (
                    <PersonTarget key={app.d} app={app} />
                ))}
            </View>
            <Animated.View
                className="absolute left-0 flex-row"
                style={{
                    top: ROW_TOP,
                    width: rowWidth,
                    paddingHorizontal: PADDING,
                    transform: [{ translateX }],
                    transition: `transform 900ms ${EASE.drag}`,
                }}
            >
                {APPS.map((app) => (
                    <ShareTarget key={app.d}>
                        <Glyph shape={app} size={ICON_SIZE} color={colors.listGlyph} />
                    </ShareTarget>
                ))}
                {hasMoreButton && (
                    <ShareTarget
                        tileClassName="rounded-[20px] border-2 border-list-tile bg-white"
                        label={messages.more}
                    >
                        <Glyph shape={glyphs.more} size={ICON_SIZE} color={colors.listText} />
                    </ShareTarget>
                )}
            </Animated.View>
        </>
    )
}

export default DemoShareList
