import { Button } from "@/components/Button"
import PixQrCode from "@/components/dashboard/GgPlansModal/PixQrCode"
import { PixLayout, Step } from "@/components/dashboard/GgPlansModal/styles"
import { useSecondsUntil } from "@/hooks/useSecondsUntil"
import type { GgPayment } from "@/services/api"
import { useTranslations } from "next-intl"
import { useEffect } from "react"
import { LuCopy } from "react-icons/lu"
import { toast } from "react-toastify"

interface PixPaymentProps {
    payment: GgPayment
    expiresAt: number
    onBack: () => void
    onExpire: () => void
}

const toClock = (seconds: number) =>
    [Math.floor(seconds / 60), seconds % 60].map((part) => String(part).padStart(2, "0")).join(":")

export default function PixPayment({ payment, expiresAt, onBack, onExpire }: PixPaymentProps) {
    const t = useTranslations("Gg")
    const tCommon = useTranslations("Common")
    const secondsLeft = useSecondsUntil(expiresAt)
    const isExpired = secondsLeft === 0

    useEffect(() => {
        if (isExpired) onExpire()
    }, [isExpired, onExpire])

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(payment.brCode)
            toast.success(tCommon("copied"))
        } catch {
            toast.error(t("copyError"))
        }
    }

    return (
        <Step>
            <PixLayout>
                <PixQrCode image={payment.qrCodeImage} timeLeft={secondsLeft / payment.expiresIn} />
                <div className="details">
                    <div className="deadline">
                        <h2 id="gg-plans-title">{t("payWithin")}</h2>
                        <strong role="timer">{toClock(secondsLeft)}</strong>
                    </div>
                    <div className="options">
                        <div className="code">
                            <input
                                readOnly
                                value={payment.brCode}
                                aria-label={t("pixCode")}
                                onFocus={(event) => event.target.select()}
                            />
                            <Button variant="gold" icon={<LuCopy />} onClick={handleCopy}>
                                {tCommon("copy")}
                            </Button>
                        </div>
                        <Button variant="deselect" onClick={onBack}>
                            {tCommon("back")}
                        </Button>
                    </div>
                </div>
            </PixLayout>
        </Step>
    )
}
