import AnimatedHeight from "@/components/dashboard/GgPlansModal/AnimatedHeight"
import PaymentConfirmed from "@/components/dashboard/GgPlansModal/PaymentConfirmed"
import PixPayment from "@/components/dashboard/GgPlansModal/PixPayment"
import PlanPicker from "@/components/dashboard/GgPlansModal/PlanPicker"
import { Dialog, Note, Overlay } from "@/components/dashboard/GgPlansModal/styles"
import GgNote from "@/components/dashboard/ProfileHeader/GgNote"
import { useCreateGgPaymentMutation } from "@/hooks/mutations/useGgMutations"
import { useGgPaymentQuery } from "@/hooks/queries/useGgQueries"
import { USER_DATA_QUERY_KEY } from "@/hooks/queries/useUserDataQuery"
import { useModalStore } from "@/hooks/useModalStore"
import type { GgPayment, GgPlan } from "@/services/api"
import { useQueryClient } from "@tanstack/react-query"
import dayjs from "dayjs"
import { useFormatter, useTranslations } from "next-intl"
import { useCallback, useEffect, useRef, useState } from "react"
import { LuX } from "react-icons/lu"
import { toast } from "react-toastify"

interface PendingPayment extends GgPayment {
    plan: GgPlan
    expiresAt: number
}

interface GgPlansModalProps {
    plans: GgPlan[]
    ggUntil: string | null
    currentLimit: string
}

export default function GgPlansModal({ plans, ggUntil, currentLimit }: GgPlansModalProps) {
    const t = useTranslations("Gg")
    const tCommon = useTranslations("Common")
    const format = useFormatter()
    const queryClient = useQueryClient()
    const setPage = useModalStore((state) => state.setPage)
    const createPayment = useCreateGgPaymentMutation()
    const dialogRef = useRef<HTMLDivElement>(null)
    const [startDate] = useState(() => dayjs(ggUntil ?? undefined))
    const [plansByDuration] = useState(() => [...plans].sort((first, second) => second.months - first.months))
    const [selectedPlan, setSelectedPlan] = useState(plansByDuration[0])
    const [payment, setPayment] = useState<PendingPayment | null>(null)
    const [isPaying, setIsPaying] = useState(false)
    const { data: isPaid = false } = useGgPaymentQuery(payment?.id)

    const notePlan = isPaid && payment ? payment.plan : selectedPlan
    const until = startDate.add(notePlan.months, "month").toDate()
    const noteDate = format.dateTime(until, { day: "2-digit", month: "2-digit", year: "numeric" })
    const close = () => setPage(null)

    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => event.key === "Escape" && setPage(null)
        window.addEventListener("keydown", handleKeyDown)
        return () => window.removeEventListener("keydown", handleKeyDown)
    }, [setPage])

    useEffect(() => {
        dialogRef.current?.focus({ preventScroll: true })
    }, [isPaying, isPaid])

    useEffect(() => {
        if (isPaid) queryClient.invalidateQueries({ queryKey: USER_DATA_QUERY_KEY })
    }, [isPaid, queryClient])

    const handlePay = () => {
        if (createPayment.isPending) return
        createPayment.mutate(selectedPlan.id, {
            onSuccess: (response) => {
                if (!response.success) return toast.error(response.error)
                const created = response.data!
                setPayment({ ...created, plan: selectedPlan, expiresAt: Date.now() + created.expiresIn * 1000 })
                setIsPaying(true)
            },
            onError: () => toast.error(t("paymentError")),
        })
    }

    const handleExpire = useCallback(() => {
        setIsPaying(false)
        toast.info(t("expired"))
    }, [t])

    const renderStep = () => {
        if (isPaid) return <PaymentConfirmed until={until} onClose={close} />
        if (isPaying && payment) {
            return (
                <PixPayment
                    payment={payment}
                    expiresAt={payment.expiresAt}
                    onBack={() => setIsPaying(false)}
                    onExpire={handleExpire}
                />
            )
        }
        return (
            <PlanPicker
                plans={plansByDuration}
                selected={selectedPlan}
                ggUntil={ggUntil}
                currentLimit={currentLimit}
                isLoading={createPayment.isPending}
                onSelect={setSelectedPlan}
                onPay={handlePay}
            />
        )
    }

    return (
        <Overlay>
            <Dialog
                ref={dialogRef}
                tabIndex={-1}
                role="dialog"
                aria-modal="true"
                aria-labelledby="gg-plans-title"
                onClick={(event) => event.stopPropagation()}
            >
                <button type="button" className="close" aria-label={tCommon("close")} onClick={close}>
                    <LuX aria-hidden />
                </button>
                <Note aria-hidden="true" data-paid={isPaid}>
                    <GgNote label={t("noteUntil", { date: noteDate })} />
                </Note>
                <div className="card">
                    <div className="band" />
                    <AnimatedHeight>{renderStep()}</AnimatedHeight>
                </div>
            </Dialog>
        </Overlay>
    )
}
