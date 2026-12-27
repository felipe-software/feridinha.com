import { QrCodeFrame } from "@/components/dashboard/GgPlansModal/styles"
import { useTranslations } from "next-intl"

interface PixQrCodeProps {
    image: string
    timeLeft: number
}

export default function PixQrCode({ image, timeLeft }: PixQrCodeProps) {
    const t = useTranslations("Gg")

    return (
        <QrCodeFrame>
            <svg viewBox="0 0 100 100" aria-hidden="true">
                <rect x="1" y="1" width="98" height="98" rx="6" />
                <rect
                    className="time-left"
                    x="1"
                    y="1"
                    width="98"
                    height="98"
                    rx="6"
                    pathLength="100"
                    strokeDasharray={`${timeLeft * 100} 100`}
                />
            </svg>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="qr-code" src={image} alt={t("qrCodeAlt")} />
        </QrCodeFrame>
    )
}
