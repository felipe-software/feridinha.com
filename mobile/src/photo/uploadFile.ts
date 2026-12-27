import { getLocalFile, getUploadUrl } from "@/history/localFiles"
import type { Upload } from "@/history/types"
import { downloadFile } from "@/import/deviceFile"

const ignoreProgress = () => undefined

export const getUploadFile = async (upload: Upload) =>
    getLocalFile(upload.name) ?? (await downloadFile({ ...upload, url: getUploadUrl(upload.name) }, ignoreProgress))
