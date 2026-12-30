"use client"

import useSite from "@/hooks/useSite"
import type { AppLocale } from "@/i18n/config"
import { usePathname } from "@/i18n/navigation"
import { getCanonicalLocaleHref, getVisitorLocaleHref } from "@/i18n/switchLocale"
import brazilFlag from "@discordapp/twemoji/dist/svg/1f1e7-1f1f7.svg"
import unitedStatesFlag from "@discordapp/twemoji/dist/svg/1f1fa-1f1f8.svg"
import type { StaticImageData } from "next/image"
import { useTranslations } from "next-intl"
import { type MouseEvent, useEffect, useRef, useState } from "react"
import { LuCheck, LuGlobe } from "react-icons/lu"

import {
    Check,
    Container,
    Flag,
    FlagContainer,
    Menu,
    Option,
    OptionLink,
    Panel,
    Popover,
    Trigger,
} from "./styles"

// Twemoji artwork is licensed under CC-BY 4.0: https://github.com/discord/twemoji
const languages: Record<AppLocale, { label: string; flag: StaticImageData }> = {
    "pt-BR": { label: "Português", flag: brazilFlag },
    en: { label: "English", flag: unitedStatesFlag },
}

const languageOrder = ["pt-BR", "en"] as const satisfies readonly AppLocale[]

export type LocaleSelectorProps = {
    locale: AppLocale
    onChange: (locale: AppLocale) => void
}

export function LocaleSelector({ locale, onChange }: LocaleSelectorProps) {
    const t = useTranslations("Nav")
    const pathname = usePathname()
    const site = useSite()
    const [isOpen, setIsOpen] = useState(false)
    const getLocaleHref = isOpen ? getVisitorLocaleHref : getCanonicalLocaleHref
    const trigger = useRef<HTMLButtonElement | null>(null)

    useEffect(() => {
        if (!isOpen) return

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key !== "Escape") return

            event.preventDefault()
            trigger.current?.focus()
            setIsOpen(false)
        }

        document.addEventListener("keydown", handleKeyDown)
        return () => document.removeEventListener("keydown", handleKeyDown)
    }, [isOpen])

    const handleSelect = (event: MouseEvent<HTMLAnchorElement>, targetLocale: AppLocale) => {
        const opensElsewhere = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey
        const leavesSite = !site.locales.includes(targetLocale)
        if (opensElsewhere || leavesSite) return

        event.preventDefault()
        setIsOpen(false)
        onChange(targetLocale)
    }

    return (
        <Container
            onMouseEnter={() => setIsOpen(true)}
            onMouseLeave={() => setIsOpen(false)}
            onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) setIsOpen(false)
            }}
        >
            <Trigger
                ref={trigger}
                aria-expanded={isOpen}
                aria-label={t("selectLanguage")}
                onClick={() => setIsOpen(true)}
                onFocus={() => setIsOpen(true)}
                type="button"
            >
                <LuGlobe aria-hidden="true" />
            </Trigger>
            <Popover $isOpen={isOpen}>
                <Panel>
                    <Menu role="group" aria-label={t("languageMenu")}>
                        {languageOrder.map((languageLocale) => {
                            const language = languages[languageLocale]
                            const isCurrent = languageLocale === locale
                            const content = (
                                <>
                                    <FlagContainer>
                                        <Flag aria-hidden="true" alt="" fill sizes="2rem" src={language.flag} />
                                    </FlagContainer>
                                    <span>{language.label}</span>
                                    <Check aria-hidden="true">{isCurrent && <LuCheck />}</Check>
                                </>
                            )

                            if (isCurrent) {
                                return (
                                    <Option
                                        type="button"
                                        key={languageLocale}
                                        aria-current="true"
                                        aria-label={`${language.label}, ${t("currentLanguage")}`}
                                        disabled
                                        lang={languageLocale}
                                    >
                                        {content}
                                    </Option>
                                )
                            }

                            return (
                                <OptionLink
                                    key={languageLocale}
                                    href={getLocaleHref({ site, locale: languageLocale, pathname })}
                                    hrefLang={languageLocale}
                                    locale={languageLocale}
                                    lang={languageLocale}
                                    onClick={(event) => handleSelect(event, languageLocale)}
                                >
                                    {content}
                                </OptionLink>
                            )
                        })}
                    </Menu>
                </Panel>
            </Popover>
        </Container>
    )
}
