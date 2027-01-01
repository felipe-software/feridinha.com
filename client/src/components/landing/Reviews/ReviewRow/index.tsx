import ReviewCard from "@/components/landing/Reviews/ReviewCard"
import type { Review } from "@/services/api"
import type { FocusEvent } from "react"
import { Group, Row } from "./styles"

type ReviewRowProps = {
    reviews: Review[]
    isReversed: boolean
}

const SECONDS_PER_FULL_CARD = 11
const MIN_CARD_FILL = 0.7

const resetFocusScroll = (event: FocusEvent<HTMLDivElement>) => {
    event.currentTarget.scrollLeft = 0
}

const ReviewRow = ({ reviews, isReversed }: ReviewRowProps) => {
    const longestContent = Math.max(...reviews.map((review) => review.content.length))
    const cards = reviews.map((review) => ({
        review,
        fill: Math.max(MIN_CARD_FILL, review.content.length / longestContent),
    }))
    const totalFill = cards.reduce((total, card) => total + card.fill, 0)
    const animation = { $isReversed: isReversed, $seconds: totalFill * SECONDS_PER_FULL_CARD }

    return (
        <Row onBlur={resetFocusScroll}>
            <Group {...animation}>
                {cards.map(({ review, fill }) => (
                    <ReviewCard key={review.id} review={review} fill={fill} />
                ))}
            </Group>
            <Group {...animation} aria-hidden>
                {cards.map(({ review, fill }) => (
                    <ReviewCard key={review.id} review={review} fill={fill} isDuplicate />
                ))}
            </Group>
        </Row>
    )
}

export default ReviewRow
