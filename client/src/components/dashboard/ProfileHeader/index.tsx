import GgCard from "@/components/dashboard/ProfileHeader/GgCard"
import { Header, Hero, Identity } from "@/components/dashboard/ProfileHeader/styles"
import ProfileIdentityPicker from "@/components/dashboard/ProfileIdentityPicker"
import { useModalStore } from "@/hooks/useModalStore"
import type { UserData } from "@/hooks/useUserDataStore"
import type { GgPlan } from "@/services/api"
import { formatUploadLimit } from "@/utils"
import { useTranslations } from "next-intl"
import { useState } from "react"

interface ProfileHeaderProps {
    user: UserData
    initialPlans?: GgPlan[]
}

export default function ProfileHeader({ user, initialPlans }: ProfileHeaderProps) {
    const t = useTranslations("Dashboard")
    const isModalOpen = useModalStore((state) => state.page !== null)
    const hasGg = user.ggUntil !== null && new Date(user.ggUntil) > new Date()
    const [isGold, setIsGold] = useState(hasGg)
    const currentLimit = formatUploadLimit(user.readableLimit).toLowerCase()

    if (isGold !== hasGg && !isModalOpen) setIsGold(hasGg)

    return (
        <Header data-gold={isGold}>
            <div className="cover">{hasGg && <div className="cover-gold" />}</div>
            <Hero>
                <Identity>
                    <div className="photo">
                        {/* OAuth profile images use provider-controlled hosts. */}
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={user.profileImage} alt="" />
                        <ProfileIdentityPicker accounts={user.authProviders} />
                    </div>
                    <div className="name">
                        <h1>{user.name}</h1>
                        <p>
                            {t.rich("profileStats", {
                                count: user.uploadCount,
                                size: currentLimit,
                                limit: (chunks) => <span className="limit">{chunks}</span>,
                            })}
                        </p>
                    </div>
                </Identity>
                <GgCard
                    ggUntil={hasGg ? user.ggUntil : null}
                    isGold={isGold}
                    currentLimit={currentLimit}
                    initialPlans={initialPlans}
                />
            </Hero>
        </Header>
    )
}
