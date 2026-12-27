import { File } from "expo-file-system"
import { launchImageLibraryAsync } from "expo-image-picker"
import { ToastAndroid } from "react-native"
import { messages } from "@/i18n"

export type PickedFile = { uri: string; mimeType: string; size: number }

const MAX_FILES = 20

export const pickFiles = async (isMultiple: boolean): Promise<PickedFile[]> => {
    const result = await launchImageLibraryAsync({
        mediaTypes: ["images", "videos"],
        allowsMultipleSelection: isMultiple,
        selectionLimit: isMultiple ? MAX_FILES : 1,
    }).catch(() => ToastAndroid.show(messages.actionError, ToastAndroid.SHORT))
    return (result?.assets ?? []).map(({ uri, mimeType, type, fileSize }) => ({
        uri,
        mimeType: mimeType ?? (type === "video" ? "video/mp4" : "image/jpeg"),
        size: fileSize ?? new File(uri).size,
    }))
}
