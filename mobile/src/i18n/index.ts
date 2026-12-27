import { Device } from "app-device"
import { en } from "@/i18n/en"
import { pt } from "@/i18n/pt"

export const isPortuguese = Device.languageTag.startsWith("pt")
const isEnglish = Device.languageTag.startsWith("en")

export const languageTag = isPortuguese || isEnglish ? Device.languageTag : "en"
export const messages = isPortuguese ? pt : en
