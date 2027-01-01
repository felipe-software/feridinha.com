export type LoginProvider = "twitch" | "google" | "discord"
export type Identity = { provider: LoginProvider; name: string }
export type LinkedAccount = Identity & { profileImage: string; linkedAt: string; isPrimary: boolean }
export type LoginAnswer = { path: string; body: Record<string, string> }
