import type { ImageSource } from "expo-image"
import { CDN_URL } from "@/config"
import { getUploadUrl } from "@/history/localFiles"

const IMAGE_THUMB = "cdn-cgi/image/width=720,height=720,fit=scale-down,format=webp,anim=false"
const VIDEO_THUMB = "cdn-cgi/media/mode=frame,time=0s,width=720,height=720,fit=scale-down"
const HEADERS = { Accept: "image/webp,*/*" }

const getSource = (options: string, name: string): ImageSource => ({
    uri: `${CDN_URL}/${options}/${getUploadUrl(name)}`,
    headers: HEADERS,
})

export const getImageThumb = (name: string) => getSource(IMAGE_THUMB, name)
export const getVideoThumb = (name: string) => getSource(VIDEO_THUMB, name)
