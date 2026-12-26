import "@/global.css"
import { Uniwind } from "uniwind"

const readColor = (name: string) => Uniwind.getCSSVariable(`--color-${name}`) as `#${string}`

export const colors = {
    base: readColor("base"),
    baseDark: readColor("base-dark"),
    surface: readColor("surface"),
    foreground: readColor("foreground"),
    purple: readColor("purple"),
    purpleLight: readColor("purple-light"),
    purpleDark: readColor("purple-dark"),
    twitch: readColor("twitch"),
    google: readColor("google"),
    discord: readColor("discord"),
    list: readColor("list"),
    listTile: readColor("list-tile"),
    listMuted: readColor("list-muted"),
    listGlyph: readColor("list-glyph"),
    listLogo: readColor("list-logo"),
    listText: readColor("list-text"),
}

export const materialTheme = {
    colorScheme: "dark",
    seedColor: colors.purple,
    colorOverrides: {
        primary: colors.purple,
        onPrimary: colors.foreground,
        secondaryContainer: colors.surface,
        onSecondaryContainer: colors.foreground,
        onSurface: colors.foreground,
    },
} as const
