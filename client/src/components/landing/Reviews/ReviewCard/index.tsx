import type { Review } from "@/services/api"
import { useFormatter, useTranslations } from "next-intl"
import Image from "next/image"
import { Author, AuthorInfo, AuthorLink, Card, Content, UserSince } from "./styles"

type ReviewCardProps = {
    review: Review
    fill: number
    isDuplicate?: boolean
}

const ReviewCard = ({ review, fill, isDuplicate }: ReviewCardProps) => {
    const t = useTranslations("Reviews")
    const format = useFormatter()

    return (
        <Card $fill={fill}>
            <Content>{review.content}</Content>
            <Author>
                <Image
                    className="no-select"
                    src={review.user.profileImage}
                    alt={t("userImageAlt")}
                    height={40}
                    width={40}
                    loading="lazy"
                />
                <AuthorInfo>
                    <AuthorLink
                        className="notranslate"
                        style={{ color: review.user.color }}
                        href={`//twitch.tv/${review.user.name}`}
                        target="_blank"
                        tabIndex={isDuplicate ? -1 : undefined}
                    >
                        @{review.user.name}
                    </AuthorLink>
                    <UserSince>
                        {t("userSince", {
                            date: format.dateTime(new Date(review.user.createdAt), {
                                day: "numeric",
                                month: "numeric",
                                year: "numeric",
                            }),
                            count: review.user.uploadCount,
                        })}
                    </UserSince>
                </AuthorInfo>
            </Author>
        </Card>
    )
}

export default ReviewCard
