import { CDN_URL } from "@/config"

export const getUploadUrl = (name: string) => `${CDN_URL}/${name}`
