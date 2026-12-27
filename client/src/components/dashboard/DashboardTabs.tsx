import { useTranslations } from "next-intl"
import type { KeyboardEvent } from "react"
import styled from "styled-components"

const TABS = ["uploads", "achievements", "account"] as const

export type DashboardTab = (typeof TABS)[number]

const Container = styled.div`
    display: flex;
    gap: 1.75rem;

    button {
        position: relative;
        min-height: 2.75rem;
        border: none;
        background: none;
        color: var(--foreground-muted);
        font-size: 1rem;
        font-weight: 600;
        cursor: pointer;
    }

    button:hover,
    button[aria-selected="true"] {
        color: var(--foreground);
    }

    button[aria-selected="true"]::after {
        content: "";
        position: absolute;
        inset: auto 0 0.25rem;
        height: 0.1875rem;
        border-radius: 1rem;
        background-color: var(--purple-gradient);
    }

    button:focus-visible {
        outline: 0.15rem solid var(--foreground);
        outline-offset: 0.1rem;
        border-radius: var(--border-radius-s);
    }

    @media (max-width: 45rem) {
        button {
            min-height: 3.5rem;
        }
    }
`

interface DashboardTabsProps {
    active: DashboardTab
    achievementCount: number
    onChange: (tab: DashboardTab) => void
}

export default function DashboardTabs({ active, achievementCount, onChange }: DashboardTabsProps) {
    const t = useTranslations("Dashboard")

    const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key]
        if (!step) return
        const next = TABS[(TABS.indexOf(active) + step + TABS.length) % TABS.length]
        onChange(next)
        document.getElementById(`tab-${next}`)?.focus()
    }

    return (
        <Container role="tablist" onKeyDown={handleKeyDown}>
            {TABS.map((tab) => (
                <button
                    key={tab}
                    type="button"
                    role="tab"
                    id={`tab-${tab}`}
                    aria-controls={`panel-${tab}`}
                    aria-selected={tab === active}
                    tabIndex={tab === active ? 0 : -1}
                    onClick={() => onChange(tab)}
                >
                    {t(`tabs.${tab}`, { count: achievementCount })}
                </button>
            ))}
        </Container>
    )
}
