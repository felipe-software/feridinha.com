import { Text, View } from "react-native"
import Animated from "react-native-reanimated"
import FeridinhaIcon from "@/components/FeridinhaIcon"
import Glyph from "@/components/Glyph"
import ShareTarget, { TARGET_SIZE } from "@/components/onboarding/ShareTarget"
import { messages } from "@/i18n"
import { glyphs } from "@/icons/glyphs"
import { colors } from "@/theme"

const COLUMNS = 4
const PADDING = 10
const GRID_TOP = 66
const ROW_HEIGHT = 80
const ROW_GAP = 14
const ICON_SIZE = 28
const APPS = [
    glyphs.bluetooth,
    glyphs.chrome,
    glyphs.discord,
    glyphs.dropbox,
    glyphs.evernote,
    glyphs.facebook,
    null,
    glyphs.gmail,
    glyphs.drive,
    glyphs.instagram,
    glyphs.linkedin,
    glyphs.messenger,
    glyphs.pinterest,
    glyphs.redditAlien,
    glyphs.signal,
    glyphs.slack,
]
const FERIDINHA_INDEX = APPS.indexOf(null)

export const getFeridinhaPosition = (width: number) => ({
    x: PADDING + ((width - PADDING * 2) / COLUMNS) * ((FERIDINHA_INDEX % COLUMNS) + 0.5),
    y: GRID_TOP + (ROW_HEIGHT + ROW_GAP) * Math.floor(FERIDINHA_INDEX / COLUMNS) + TARGET_SIZE / 2,
})

const DemoAppGrid = ({ width, isPicked }: { width: number; isPicked: boolean }) => {
    const cellWidth = (width - PADDING * 2) / COLUMNS
    return (
        <>
            <Text allowFontScaling={false} className="absolute top-7 left-5 font-sans text-lg font-bold text-list-text">
                {messages.allApps}
            </Text>
            <View
                className="absolute flex-row flex-wrap"
                style={{ top: GRID_TOP, right: PADDING, left: PADDING, rowGap: ROW_GAP }}
            >
                {APPS.map((app) =>
                    app ? (
                        <View key={app.d} className="items-center" style={{ width: cellWidth }}>
                            <ShareTarget>
                                <Glyph shape={app} size={ICON_SIZE} color={colors.listGlyph} />
                            </ShareTarget>
                        </View>
                    ) : (
                        <Animated.View
                            key="feridinha"
                            className="items-center"
                            style={{
                                width: cellWidth,
                                transform: [{ scale: isPicked ? 0.86 : 1 }],
                                transition: "transform 150ms ease",
                            }}
                        >
                            <ShareTarget tileClassName="rounded-[20px] bg-base" label="Feridinha">
                                <FeridinhaIcon size={36} />
                            </ShareTarget>
                        </Animated.View>
                    ),
                )}
            </View>
        </>
    )
}

export default DemoAppGrid
