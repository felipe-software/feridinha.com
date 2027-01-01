import { StyledText, Touchable } from "app-controls"
import Icon from "@/components/ui/Icon"
import { useIsLiked } from "@/highlights/likedHighlights"
import { likeHighlight, useLikes } from "@/highlights/store"
import { messages } from "@/i18n"
import likedIcon from "@/icons/solar/heart-bold.svg"
import likeIcon from "@/icons/solar/heart-linear.svg"
import { colors } from "@/theme/colors"

const HEIGHT = 48

const LikeButton = ({ name }: { name: string }) => {
    const isLiked = useIsLiked(name)
    const likes = useLikes(name)
    const total = likes === undefined ? undefined : Math.max(likes, Number(isLiked))

    return (
        <Touchable
            role="button"
            label={total === undefined ? messages.like : `${messages.like}, ${total}`}
            isSelected={isLiked}
            ripple={colors.ripple}
            onPress={() => likeHighlight(name, !isLiked)}
            layout={{
                height: HEIGHT,
                minWidth: HEIGHT,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                paddingHorizontal: 14,
            }}
            style={{ background: colors.surface, cornerRadius: HEIGHT / 2 }}
        >
            <Icon image={isLiked ? likedIcon : likeIcon} size={22} color={isLiked ? colors.like : colors.foreground} />
            {total !== undefined && <StyledText role="hidden" text={`${total}`} fontSize={16} maxScale={1.3} />}
        </Touchable>
    )
}

export default LikeButton
