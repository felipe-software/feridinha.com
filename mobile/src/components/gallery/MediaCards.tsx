import { View } from "nitro-ui-renderer"
import { DOCK_SHADOW } from "@/components/tabs/TabDock"
import Icon from "@/components/ui/Icon"
import fileIcon from "@/icons/solar/file-linear.svg"
import photoIcon from "@/icons/solar/gallery-linear.svg"
import videoIcon from "@/icons/solar/play-linear.svg"
import { colors } from "@/theme/colors"

const SIDE_CARD = { size: 90, iconSize: 36, cornerRadius: 18, background: colors.folder }

const CARDS = [
    { ...SIDE_CARD, name: "video", icon: videoIcon, rotate: -6 },
    {
        name: "photo",
        icon: photoIcon,
        size: 120,
        iconSize: 48,
        cornerRadius: 24,
        background: colors.purple,
        rotate: 0,
        boxShadow: DOCK_SHADOW,
    },
    { ...SIDE_CARD, name: "file", icon: fileIcon, rotate: 6 },
]

const MediaCards = () => (
    <View layout={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        {CARDS.map(({ name, icon, size, iconSize, ...style }) => (
            <View
                key={name}
                layout={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}
                style={style}
            >
                <Icon image={icon} size={iconSize} />
            </View>
        ))}
    </View>
)

export default MediaCards
