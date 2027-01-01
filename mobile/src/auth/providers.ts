import type { LoginProvider } from "@/auth/types"
import discordIcon from "@/icons/discord.svg"
import googleIcon from "@/icons/google.svg"
import twitchIcon from "@/icons/twitch.svg"
import { colors } from "@/theme/colors"

export const PROVIDERS = {
    twitch: { name: "Twitch", icon: twitchIcon, color: colors.twitch },
    google: { name: "Google", icon: googleIcon, color: colors.baseDark },
    discord: { name: "Discord", icon: discordIcon, color: colors.discord },
} as const

export const PROVIDER_IDS: LoginProvider[] = ["twitch", "google", "discord"]
