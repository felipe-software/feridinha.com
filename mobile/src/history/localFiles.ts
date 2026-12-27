import { CDN_URL } from "@/config"

const localFiles = new Map<string, string>()

export const keepLocalFile = (name: string, uri: string) => localFiles.set(name, uri)
export const getLocalFile = (name: string) => localFiles.get(name)
export const getUploadUrl = (name: string) => `${CDN_URL}/${name}`
export const getUploadSource = (name: string) => localFiles.get(name) ?? getUploadUrl(name)
