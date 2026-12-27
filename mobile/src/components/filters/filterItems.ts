import type { ImageLoader } from "nitro-ui-renderer/hybrids"
import type { Filter } from "@/history/filters"
import type { Network } from "@/history/types"
import { messages } from "@/i18n"
import instagramIcon from "@/icons/instagram.svg"
import redditIcon from "@/icons/reddit-alien.svg"
import galleryBold from "@/icons/solar/gallery-bold.svg"
import galleryLinear from "@/icons/solar/gallery-linear.svg"
import globalBold from "@/icons/solar/global-bold.svg"
import globalLinear from "@/icons/solar/global-linear.svg"
import playBold from "@/icons/solar/play-bold.svg"
import playLinear from "@/icons/solar/play-linear.svg"
import widgetBold from "@/icons/solar/widget-2-bold.svg"
import widgetLinear from "@/icons/solar/widget-2-linear.svg"
import tiktokIcon from "@/icons/tiktok.svg"
import xIcon from "@/icons/x.svg"

type FilterItem = { filter: Filter; label: string; icon: ImageLoader; selectedIcon: ImageLoader }

type NetworkItem = { filter: Network; label: string; icon: ImageLoader }

export const FILTER_ITEMS: FilterItem[] = [
    { filter: "all", label: messages.all, icon: widgetLinear, selectedIcon: widgetBold },
    { filter: "videos", label: messages.videos, icon: playLinear, selectedIcon: playBold },
    { filter: "photos", label: messages.photos, icon: galleryLinear, selectedIcon: galleryBold },
    { filter: "social", label: messages.socialMedia, icon: globalLinear, selectedIcon: globalBold },
]

export const NETWORK_ITEMS: NetworkItem[] = [
    { filter: "INSTAGRAM", label: "Instagram", icon: instagramIcon },
    { filter: "TIKTOK", label: "TikTok", icon: tiktokIcon },
    { filter: "TWITTER", label: "X", icon: xIcon },
    { filter: "REDDIT", label: "Reddit", icon: redditIcon },
]
