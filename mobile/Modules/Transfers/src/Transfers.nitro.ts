import { Android, type HybridObject } from "nitro-core"
import type { PickedFile } from "./PickedFile"
import type { UploadAnswer } from "./UploadAnswer"
import type { UploadRequest } from "./UploadRequest"

export * from "#nitro/Transfers"

@Android({ language: "kotlin", implementation: { className: "HybridTransfers" } })
export declare class Transfers extends HybridObject {
    static pickMedia(limit: number): Promise<PickedFile[]>
    static pickFiles(limit: number): Promise<PickedFile[]>
    static readFile(uri: string): Promise<PickedFile>
    static download(url: string, name: string, size: number, onProgress: (progress: number) => void): Promise<string>
    static upload(request: UploadRequest, onProgress: (progress: number) => void): Promise<UploadAnswer>
    static saveToGallery(uri: string, mimeType: string): Promise<boolean>
    static copyFile(uri: string, mimeType: string): Promise<void>
    static shareFile(uri: string, mimeType: string): Promise<void>
    static shareAsset(path: string, mimeType: string, title: string): Promise<void>
}
