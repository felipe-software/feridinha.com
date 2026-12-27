import { requireNativeModule } from "expo"

export type VideoFrame = { uri: string; duration: number }

type VideoFrameModule = { read: (source: string, name: string) => Promise<VideoFrame> }

export default requireNativeModule<VideoFrameModule>("VideoFrame")
