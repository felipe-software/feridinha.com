export const colors = {
    base: "#181922",
    baseDark: "#111218",
    surface: "#282a36",
    surfaceEdge: "#22242e",
    folder: "#3a3d4e",
    foreground: "#f8f8f8",
    white: "#ffffff",
    scrim: "#0808128c",
    shadow: "#00000077",
    ripple: "#f8f8f833",
    purple: "#b13aec",
    like: "#ff5555",
    twitch: "#9146ff",
    discord: "#5865f2",
    list: "#efedf4",
    listField: "#e4e1ec",
    listTile: "#d9d6e2",
    listMuted: "#a5a1b2",
    listGlyph: "#565362",
    listText: "#1b1b21",
} as const

export const fade = (color: string, opacity: number) => {
    const alpha = Math.round(opacity * 255)
    return `${color}${alpha.toString(16).padStart(2, "0")}`
}
