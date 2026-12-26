export const colors = {
    base: "#181922",
    baseDark: "#111218",
    surface: "#282a36",
    foreground: "#f8f8f8",
    purple: "#b13aec",
    purpleLight: "#cf86ea",
    purpleDark: "#9130c4",
    error: "#e5484d",
    twitch: "#9146ff",
    google: "#f8f8f8",
    discord: "#5865f2",
    scrim: "#0808128c",
} as const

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
