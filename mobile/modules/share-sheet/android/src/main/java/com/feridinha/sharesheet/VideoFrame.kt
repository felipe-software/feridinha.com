package com.feridinha.sharesheet

import android.content.Context
import android.graphics.Bitmap
import android.media.MediaMetadataRetriever
import android.media.MediaMetadataRetriever.METADATA_KEY_DURATION
import android.media.MediaMetadataRetriever.OPTION_CLOSEST_SYNC
import android.net.Uri
import android.os.Build
import java.io.File

private const val FRAME_TIME_US = 1_000_000L
private const val FRAME_SIZE = 512
private const val JPEG_QUALITY = 80

object VideoFrame {
  fun read(context: Context, source: String, name: String): Map<String, Any> {
    val folder = File(context.cacheDir, "videoFrames/$name")
    val saved = folder.listFiles()?.firstOrNull { it.extension == "jpg" }
    return describe(saved ?: extract(source, folder))
  }

  private fun describe(frame: File) = mapOf(
    "uri" to Uri.fromFile(frame).toString(),
    "duration" to frame.nameWithoutExtension.toLong()
  )

  private fun extract(source: String, folder: File): File {
    val retriever = MediaMetadataRetriever()
    try {
      if (source.startsWith("file:")) retriever.setDataSource(Uri.parse(source).path)
      else retriever.setDataSource(source, emptyMap())

      val duration = retriever.extractMetadata(METADATA_KEY_DURATION)?.toLongOrNull() ?: 0
      val bitmap = checkNotNull(readBitmap(retriever)) { "The video has no frame" }
      folder.mkdirs()
      val partial = File(folder, "frame.part")
      partial.outputStream().use { bitmap.compress(Bitmap.CompressFormat.JPEG, JPEG_QUALITY, it) }
      return File(folder, "$duration.jpg").also { check(partial.renameTo(it)) }
    } finally {
      retriever.release()
    }
  }

  private fun readBitmap(retriever: MediaMetadataRetriever) =
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O_MR1) {
      retriever.getScaledFrameAtTime(FRAME_TIME_US, OPTION_CLOSEST_SYNC, FRAME_SIZE, FRAME_SIZE)
    } else {
      retriever.getFrameAtTime(FRAME_TIME_US, OPTION_CLOSEST_SYNC)
    }
}
