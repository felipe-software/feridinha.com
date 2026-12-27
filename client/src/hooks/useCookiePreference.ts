import { useHasHydrated } from "@/hooks/useSession"
import Cookies from "js-cookie"
import { useCallback, useState } from "react"

const PREFERENCE_COOKIE_DAYS = 365

export const useCookiePreference = <T extends string>(
    name: string,
    parse: (value?: string) => T,
    serverValue: T,
) => {
    const hasHydrated = useHasHydrated()
    const [value, setValue] = useState<T>(() => (hasHydrated ? parse(Cookies.get(name)) : serverValue))

    const updateValue = useCallback(
        (nextValue: T) => {
            Cookies.set(name, nextValue, { path: "/", sameSite: "lax", expires: PREFERENCE_COOKIE_DAYS })
            setValue(nextValue)
        },
        [name],
    )

    return [value, updateValue] as const
}
