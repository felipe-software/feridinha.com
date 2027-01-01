import { Device } from "app-device"

export const IS_THE_LITTLE_F = Device.appName === "The Little F"
const DOMAIN = IS_THE_LITTLE_F ? "thelittlef.com" : "feridinha.com"

export const API_URL = process.env.NITRO_PUBLIC_API_URL ?? `https://api.${DOMAIN}`
export const CDN_URL = process.env.NITRO_PUBLIC_CDN_URL ?? `https://c.${DOMAIN}`
export const THUMB_URL = process.env.NITRO_PUBLIC_CDN_URL ?? "https://c.feridinha.com"
export const SITE_URL = `https://${DOMAIN}`
export const REPOSITORY = "felipe-software/feridinha.com"
export const LIMIT_MB = { anonymous: 15, account: 100 }
export const MAX_ALBUM_FILES = 25
