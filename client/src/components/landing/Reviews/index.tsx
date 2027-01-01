import { Button } from "@/components/Button"
import Loading from "@/components/Loading"
import { useModalStore } from "@/hooks/useModalStore"
import CreateReviewPage from "@/app/[locale]/create-review/page"
import { useHomeReviews } from "@/hooks/useHomeReviews"
import type { HomeReviews } from "@/services/api"
import { useLocale, useTranslations } from "next-intl"
import { useEffect } from "react"
import { LuBan, LuCheckCheck, LuHourglass, LuPencil } from "react-icons/lu"
import { toast } from "react-toastify"
import ReviewRow from "./ReviewRow"
import { Container, Rows } from "./styles"

const ROW_COUNT = 3

export default function Reviews({ initialReviews }: { initialReviews?: HomeReviews }) {
    const modalStore = useModalStore()
    const t = useTranslations("Reviews")
    const locale = useLocale()
    const { data, error, isPending: isLoading } = useHomeReviews(initialReviews)
    const reviews = data?.public
    const localizedReviews = (reviews ?? []).map((review) => ({
        ...review,
        content: (locale === "en" && review.contentEn) || review.content,
    }))
    const reviewsByLength = localizedReviews.sort((a, b) => a.content.length - b.content.length)
    const rowSize = Math.ceil(reviewsByLength.length / ROW_COUNT)
    const rows = Array.from({ length: ROW_COUNT }, (_, index) =>
        reviewsByLength.slice(index * rowSize, (index + 1) * rowSize),
    ).filter((row) => row.length > 0)
    const myReview = data?.yours
    const containerVariants = {
        hidden: {
            y: -60,
            opacity: 0,
        },
        visible: {
            y: 0,
            opacity: 1,
        },
    }

    useEffect(() => {
        if (error) toast.error(error.message)
    }, [error])

    const handleCreateReview = () => {
        modalStore.setPage({ jsx: <CreateReviewPage /> })
    }

    return (
        <>
            <Container
                data-nosnippet
                variants={containerVariants}
                initial="hidden"
                whileInView="visible"
                transition={{ duration: 0.5 }}
                viewport={{ once: true }}
            >
                <h2>
                    <span className="notranslate">reviews</span> {t("sectionTitle")}
                </h2>
                {!isLoading && !myReview && (
                    <Button
                        className="review-button"
                        icon={<LuPencil />}
                        variant="green"
                        children={t("writeReview")}
                        onClick={handleCreateReview}
                    />
                )}
                {myReview &&
                    !myReview.hasBeenApproved &&
                    !myReview.notApprovedReason && (
                        <Button
                            className="review-button"
                            icon={<LuHourglass />}
                            variant="cyan"
                            children={t("pending")}
                            onClick={() => {
                                toast.info(t("pendingInfo"))
                            }}
                        />
                    )}

                {myReview && myReview.notApprovedReason && (
                    <Button
                        className="review-button"
                        icon={<LuBan />}
                        variant="red"
                        children={
                            <>
                                {t("rejected")}
                                <br />
                                {t("clickForDetails")}
                            </>
                        }
                        onClick={() => {
                            toast.info(`${t("rejectionReason")}: ${myReview.notApprovedReason ?? t("notProvided")}`)
                        }}
                    />
                )}

                {myReview && myReview.hasBeenApproved && (
                    <Button
                        className="review-button"
                        icon={<LuCheckCheck />}
                        variant="green"
                        children={t("approved")}
                        onClick={() => {
                            toast.info(t("approvedInfo"))
                        }}
                    />
                )}
                {/* <button className="review-button" onClick={handleCreateReview}>
                <span className="notranslate material-icon">edit</span>
                Criar review
            </button> */}

                <Rows>
                    {rows.map((row, index) => (
                        <ReviewRow key={index} reviews={row} isReversed={index % 2 === 1} />
                    ))}
                </Rows>
                {reviews?.length === 0 && (
                    <p
                        style={{
                            color: "var(--dracula-gray)",
                            textAlign: "center",
                            fontSize: "1.25rem",
                            padding: "3rem 0",
                        }}
                    >
                        {t("noneFound")}
                    </p>
                )}
            </Container>
            <Loading isLoading={isLoading} message={t("loading")} />
        </>
    )
}
