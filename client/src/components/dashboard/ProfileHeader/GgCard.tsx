import { Button } from "@/components/Button"
import GgPlansModal from "@/components/dashboard/GgPlansModal"
import GgNote from "@/components/dashboard/ProfileHeader/GgNote"
import { Card } from "@/components/dashboard/ProfileHeader/styles"
import { useGgPlansQuery } from "@/hooks/queries/useGgQueries"
import { useModalStore } from "@/hooks/useModalStore"
import type { GgPlan } from "@/services/api"
import { useFormatter, useLocale, useTranslations } from "next-intl"
import { useState } from "react"

interface GgCardProps {
    ggUntil: string | null
    isGold: boolean
    currentLimit: string
    initialPlans?: GgPlan[]
}

export default function GgCard({ ggUntil, isGold, currentLimit, initialPlans }: GgCardProps) {
    const t = useTranslations("Gg")
    const format = useFormatter()
    const isEnglish = useLocale() === "en"
    const { data: plans } = useGgPlansQuery(initialPlans)
    const setPage = useModalStore((state) => state.setPage)
    const [startedTorn] = useState(!isGold)

    if (!plans && !ggUntil) return null

    const openPlans = () => {
        if (!plans) return
        setPage({ jsx: <GgPlansModal plans={plans} ggUntil={ggUntil} currentLimit={currentLimit} /> })
    }
    const until = new Date(ggUntil ?? 0)
    const readableDate = format.dateTime(until, { dateStyle: "medium" })
    const shortDate = format.dateTime(until, { day: "2-digit", month: "2-digit", year: "numeric" })

    return (
        <Card>
            <div className="note" aria-hidden="true" onClick={openPlans}>
                {(startedTorn || !isGold) && (
                    <div className="torn-note">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img className="torn-right" src="/gg/torn-right.webp" alt="" />
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                            className="torn-left"
                            src={isEnglish ? "/gg/torn-left-en.webp" : "/gg/torn-left.webp"}
                            alt=""
                        />
                    </div>
                )}
                {ggUntil && <GgNote label={t("noteUntil", { date: shortDate })} />}
            </div>
            <div className="status">
                <div aria-live="polite">
                    <h2>{isGold ? t("activeUntil", { date: readableDate }) : t("inactive")}</h2>
                    <p>{t(isGold ? "activeHint" : "inactiveHint")}</p>
                </div>
                {plans && (
                    <Button variant={isGold ? "deselect" : "gold"} onClick={openPlans}>
                        {t(isGold ? "extend" : "seePlans")}
                    </Button>
                )}
            </div>
        </Card>
    )
}
