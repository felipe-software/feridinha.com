import { Button } from "@/components/Button"
import { Step } from "@/components/dashboard/GgPlansModal/styles"
import { useFormatter, useTranslations } from "next-intl"

interface PaymentConfirmedProps {
    until: Date
    onClose: () => void
}

export default function PaymentConfirmed({ until, onClose }: PaymentConfirmedProps) {
    const t = useTranslations("Gg")
    const tCommon = useTranslations("Common")
    const format = useFormatter()

    return (
        <Step className="centered">
            <div className="heading" role="status">
                <h2 id="gg-plans-title">{t("activeUntil", { date: format.dateTime(until, { dateStyle: "long" }) })}</h2>
                <p>{t("paid")}</p>
            </div>
            <Button variant="gold" onClick={onClose}>
                {tCommon("close")}
            </Button>
        </Step>
    )
}
