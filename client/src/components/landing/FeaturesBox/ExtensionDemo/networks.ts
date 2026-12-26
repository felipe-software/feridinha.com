import type { ActionIconShape } from "@/components/landing/FeaturesBox/ExtensionDemo/actionIcons"
import {
    INSTAGRAM_BOOKMARK,
    INSTAGRAM_COMMENT,
    INSTAGRAM_LIKE,
    INSTAGRAM_SHARE,
    REDDIT_AWARD,
    REDDIT_COMMENT,
    REDDIT_DOWNVOTE,
    REDDIT_SHARE,
    REDDIT_UPVOTE,
    TIKTOK_BOOKMARK,
    TIKTOK_COMMENT,
    TIKTOK_LIKE,
    TIKTOK_SHARE,
    X_BOOKMARK,
    X_LIKE,
    X_REPLY,
    X_REPOST,
    X_SHARE,
} from "@/components/landing/FeaturesBox/ExtensionDemo/actionIcons"
import type { IconType } from "react-icons"
import { FaInstagram, FaReddit, FaTiktok, FaXTwitter } from "react-icons/fa6"

type PostAction = { icons: ActionIconShape[]; count?: number }

export type Network = {
    id: "twitter" | "instagram" | "tiktok" | "reddit"
    Logo: IconType
    clip: string
    poster: string
    actions: PostAction[]
    endActions?: PostAction[]
}

export const NETWORKS: Network[] = [
    {
        id: "twitter",
        Logo: FaXTwitter,
        clip: "https://c.feridinha.com/nFkgU.mp4",
        poster: "https://c.feridinha.com/rGniT.webp",
        actions: [
            { icons: [X_REPLY], count: 23 },
            { icons: [X_REPOST], count: 148 },
            { icons: [X_LIKE], count: 912 },
        ],
        endActions: [{ icons: [X_BOOKMARK] }, { icons: [X_SHARE] }],
    },
    {
        id: "instagram",
        Logo: FaInstagram,
        clip: "https://c.feridinha.com/FaDIT.mp4",
        poster: "https://c.feridinha.com/wlDF8.webp",
        actions: [{ icons: [INSTAGRAM_LIKE] }, { icons: [INSTAGRAM_COMMENT] }, { icons: [INSTAGRAM_SHARE] }],
        endActions: [{ icons: [INSTAGRAM_BOOKMARK] }],
    },
    {
        id: "tiktok",
        Logo: FaTiktok,
        clip: "https://c.feridinha.com/eobOi.mp4",
        poster: "https://c.feridinha.com/HoWnp.webp",
        actions: [
            { icons: [TIKTOK_LIKE], count: 912 },
            { icons: [TIKTOK_COMMENT], count: 23 },
            { icons: [TIKTOK_BOOKMARK], count: 41 },
            { icons: [TIKTOK_SHARE], count: 148 },
        ],
    },
    {
        id: "reddit",
        Logo: FaReddit,
        clip: "https://c.feridinha.com/BdzHg.mp4",
        poster: "https://c.feridinha.com/d9d7u.webp",
        actions: [
            { icons: [REDDIT_UPVOTE, REDDIT_DOWNVOTE], count: 912 },
            { icons: [REDDIT_COMMENT], count: 23 },
            { icons: [REDDIT_AWARD] },
            { icons: [REDDIT_SHARE] },
        ],
    },
]
