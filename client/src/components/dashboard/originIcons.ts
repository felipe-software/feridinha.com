import { UploadOrigin } from "@/hooks/useUserDataStore"
import { IconType } from "react-icons"
import { FaInstagram, FaReddit, FaTiktok, FaXTwitter } from "react-icons/fa6"

export const originIcons: Record<UploadOrigin, IconType> = {
    TIKTOK: FaTiktok,
    INSTAGRAM: FaInstagram,
    REDDIT: FaReddit,
    TWITTER: FaXTwitter,
}
