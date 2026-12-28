import LikeBurst from "@/components/DailyHighlight/LikeButton/LikeBurst"
import { Count, Heart, LikeArea, Pill } from "@/components/DailyHighlight/LikeButton/styles"
import { useHighlightLikes } from "@/hooks/useHighlightLikes"
import apiService from "@/services/api"
import { useTranslations } from "next-intl"
import { usePostHog } from "posthog-js/react"
import { useState } from "react"
import { LuHeart } from "react-icons/lu"
import { useLocalStorage } from "usehooks-ts"

const LikeButton = ({ name }: { name: string }) => {
    const t = useTranslations("DailyHighlight")
    const posthog = usePostHog()
    const [isLiked, setIsLiked] = useLocalStorage(`liked-${name}`, false)
    const { likes, addLikes } = useHighlightLikes(name)
    const total = likes !== undefined ? Math.max(likes, Number(isLiked)) : undefined
    const label = total === undefined ? t("like") : t("likeCount", { count: total })
    const [animation, setAnimation] = useState<"like" | "unlike">()

    const handleClick = () => {
        apiService.likeHighlight({ name, distinctId: posthog.get_distinct_id(), isLiked: !isLiked })
        addLikes(isLiked ? -1 : 1)
        setIsLiked(!isLiked)
        setAnimation(isLiked ? "unlike" : "like")
    }

    return (
        <LikeArea data-animation={animation}>
            <Pill type="button" aria-pressed={isLiked} aria-label={label} onClick={handleClick}>
                <Heart>
                    <LuHeart />
                    <LuHeart className="fill" />
                </Heart>
                {total !== undefined && <Count key={total}>{total}</Count>}
            </Pill>
            {animation === "like" && <LikeBurst />}
        </LikeArea>
    )
}

export default LikeButton
