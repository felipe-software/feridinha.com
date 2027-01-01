import { Touchable } from "app-controls"
import { JellyTabBar } from "app-jellytabs"
import { Application, useSafeAreaInsets, View } from "nitro-ui-renderer"
import { TAB_ITEMS, TAB_NAMES, type TabName } from "@/components/tabs/tabItems"
import Icon from "@/components/ui/Icon"
import addIcon from "@/icons/solar/add-linear.svg"
import { colors, fade } from "@/theme/colors"

const FADE_HEIGHT = 56
const CONTENT_GAP = 16
export const TRACK_HEIGHT = 64
const TRACK_WIDTH = TAB_NAMES.length > 2 ? 244 : 188
export const EDGE_SPACE = 20
export const MAX_WIDTH = 430
export const DOCK_SHADOW = Application.supportsShadows
    ? [{ offsetX: 0, offsetY: 4, blurRadius: 16, color: colors.shadow }]
    : undefined

export const getEdgeSpace = (bottomInset: number) => Math.max(bottomInset, EDGE_SPACE) + 8

export const getDockSpace = (bottomInset: number) => CONTENT_GAP + TRACK_HEIGHT + getEdgeSpace(bottomInset)

type Props = { tab: TabName; sendLabel: string; onChangeTab: (tab: TabName) => void; onSend: () => void }

const TabDock = ({ tab, sendLabel, onChangeTab, onSend }: Props) => {
    const { bottom } = useSafeAreaInsets()
    return (
        <>
            <View
                isUserInteractionEnabled={false}
                layout={{ position: "absolute", right: 0, bottom: 0, left: 0, height: FADE_HEIGHT }}
                style={{
                    background: {
                        type: "linear-gradient",
                        colors: [fade(colors.baseDark, 0), fade(colors.baseDark, 0.85)],
                    },
                }}
            />
            <View layout={{ position: "absolute", right: 0, bottom: getEdgeSpace(bottom), left: 0 }}>
                <View
                    layout={{
                        width: "100%",
                        maxWidth: MAX_WIDTH,
                        flexDirection: "row",
                        alignSelf: "center",
                        justifyContent: "space-between",
                        paddingHorizontal: EDGE_SPACE,
                    }}
                >
                    <View style={{ cornerRadius: TRACK_HEIGHT / 2, boxShadow: DOCK_SHADOW }}>
                        <JellyTabBar
                            tabs={TAB_ITEMS}
                            selectedIndex={TAB_NAMES.indexOf(tab)}
                            accentColor={colors.purple}
                            activeContentColor={colors.foreground}
                            inactiveContentColor={colors.listMuted}
                            outlineColor={colors.surfaceEdge}
                            surfaceColor={colors.surface}
                            onTabPress={(index) => onChangeTab(TAB_NAMES[index] ?? "gallery")}
                            layout={{ width: TRACK_WIDTH, height: TRACK_HEIGHT }}
                        />
                    </View>
                    <View style={{ cornerRadius: TRACK_HEIGHT / 2, boxShadow: DOCK_SHADOW }}>
                        <Touchable
                            role="button"
                            label={sendLabel}
                            ripple={colors.ripple}
                            onPress={onSend}
                            layout={{
                                width: TRACK_HEIGHT,
                                height: TRACK_HEIGHT,
                                alignItems: "center",
                                justifyContent: "center",
                            }}
                            style={{ background: colors.surface, cornerRadius: TRACK_HEIGHT / 2 }}
                        >
                            <Icon image={addIcon} size={38} />
                        </Touchable>
                    </View>
                </View>
            </View>
        </>
    )
}

export default TabDock
