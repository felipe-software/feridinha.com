import { Button } from "@/components/Button"
import { PlanGrid, Step } from "@/components/dashboard/GgPlansModal/styles"
import type { GgPlan } from "@/services/api"
import { useFormatter, useTranslations } from "next-intl"

interface PlanPickerProps {
    plans: GgPlan[]
    selected: GgPlan
    ggUntil: string | null
    currentLimit: string
    isLoading: boolean
    onSelect: (plan: GgPlan) => void
    onPay: () => void
}

export default function PlanPicker({
    plans,
    selected,
    ggUntil,
    currentLimit,
    isLoading,
    onSelect,
    onPay,
}: PlanPickerProps) {
    const t = useTranslations("Gg")
    const format = useFormatter()

    const formatPrice = (cents: number) => format.number(cents / 100, { style: "currency", currency: "BRL" })
    const [longestPlan] = plans
    const singleMonthPlan = plans.find(({ months }) => months === 1)
    const savings = singleMonthPlan ? singleMonthPlan.price * longestPlan.months - longestPlan.price : 0
    const description = ggUntil
        ? t("extendDescription", { date: format.dateTime(new Date(ggUntil), { dateStyle: "long" }) })
        : t("description", { limit: currentLimit })

    return (
        <Step className="centered">
            <div className="heading">
                <h2 id="gg-plans-title">{ggUntil ? t("extend") : "Feridinha GG"}</h2>
                <p>{description}</p>
            </div>
            <PlanGrid disabled={isLoading}>
                <legend>{t("choosePlan")}</legend>
                {plans.map((plan) => (
                    <label key={plan.id}>
                        <input
                            type="radio"
                            name="gg-plan"
                            value={plan.id}
                            checked={selected.id === plan.id}
                            onChange={() => onSelect(plan)}
                        />
                        <span className="duration">{t("months", { count: plan.months })}</span>
                        <strong className="price">{formatPrice(plan.price)}</strong>
                        <span className="per-month">
                            {plan.months > 1
                                ? t("perMonth", { price: formatPrice(plan.price / plan.months) })
                                : t("tryOut")}
                        </span>
                        {plan === longestPlan && savings > 0 && (
                            <span className="savings">{t("savings", { price: formatPrice(savings) })}</span>
                        )}
                    </label>
                ))}
            </PlanGrid>
            <Button variant="gold" isLoading={isLoading} onClick={onPay}>
                {t("payWithPix", { price: formatPrice(selected.price) })}
            </Button>
            <p className="footnote">{t("noRenewal")}</p>
        </Step>
    )
}
