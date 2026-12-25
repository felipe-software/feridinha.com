export type ButtonState = "idle" | "loading" | "done" | "error"

const round = `fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"`

export const icons: Record<ButtonState, string> = {
    idle: `<path fill="currentColor" transform="translate(3.6 2.2) scale(.0145)" d="M70 59h987a62 62 0 0 1 62 62v219H526v203h180a281 281 0 0 1 281 281H582a56 56 0 0 0-56 56v410a281 281 0 0 1-281-281V315A281 281 0 0 1 70 59Z"/>`,
    loading: `<g ${round}><circle cx="12" cy="12" r="9" opacity=".25"/><path d="M12 3a9 9 0 0 1 9 9"/></g>`,
    done: `<g ${round}><circle cx="12" cy="12" r="9"/><path d="m8 12.3 2.8 2.7 5.2-5.6"/></g>`,
    error: `<g ${round}><circle cx="12" cy="12" r="9"/><path d="M12 7.5v5M12 16.2v.1"/></g>`,
}
