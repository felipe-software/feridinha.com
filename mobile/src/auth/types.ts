export type LoginProvider = "twitch" | "google" | "discord"
export type LoginAnswer = { path: string; body: Record<string, string> }
