"use client"

import { createNavigation } from "next-intl/navigation"
import type { ComponentProps } from "react"
import useSite from "@/hooks/useSite"
import { SITE_ROUTING } from "@/i18n/routing"

const NAVIGATION = {
    feridinha: createNavigation(SITE_ROUTING.feridinha),
    thelittlef: createNavigation(SITE_ROUTING.thelittlef),
}

const useNavigation = () => NAVIGATION[useSite().id]

export const Link = (props: ComponentProps<typeof NAVIGATION.feridinha.Link>) => {
    const { Link: SiteLink } = useNavigation()
    return <SiteLink {...props} />
}

export const usePathname = () => useNavigation().usePathname()

export const useRouter = () => useNavigation().useRouter()
