import { Transfers } from "app-transfers"
import { getLocalFile } from "@/history/localFiles"
import type { Upload } from "@/history/types"
import { getUploadUrl } from "@/history/uploadUrl"

const ignoreProgress = () => undefined

export const getUploadFile = async ({ name, size }: Upload) =>
    getLocalFile(name) ?? (await Transfers.download(getUploadUrl(name), name, size, ignoreProgress))
