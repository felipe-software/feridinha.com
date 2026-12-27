import type { ApiAchievement } from "@/hooks/useUserDataStore"
import { useTranslations } from "next-intl"
import styled from "styled-components"

const Container = styled.li`
    display: flex;
    align-items: center;
    gap: 1rem;

    &.locked strong {
        color: var(--foreground-muted);
    }

    img {
        flex: none;
        width: 5rem;
        height: 5rem;
        border-radius: 0.125rem;
        image-rendering: pixelated;
    }

    strong {
        display: block;
        line-height: 1.25;
        overflow-wrap: anywhere;
    }

    p {
        margin-top: 0.25rem;
        color: var(--foreground-muted);
        line-height: 1.4;
    }
`

export default function Achievement({ achievement }: { achievement: ApiAchievement }) {
    const t = useTranslations("Dashboard")
    const { name, description, hiddenDescription, secretUrl, publicUrl } = achievement
    const isUnlocked = Boolean(secretUrl)

    return (
        <Container className={isUnlocked ? "" : "locked"}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={isUnlocked ? secretUrl : publicUrl} alt="" />
            <div>
                <strong>{isUnlocked ? name : t("achievementLocked")}</strong>
                <p>{isUnlocked ? description : hiddenDescription || t("achievementsLocked")}</p>
            </div>
        </Container>
    )
}
