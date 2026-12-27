package com.margelo.nitro.app.media

import android.graphics.Bitmap
import android.media.MediaMetadataRetriever
import android.media.MediaMetadataRetriever.METADATA_KEY_DURATION
import android.media.MediaMetadataRetriever.OPTION_CLOSEST_SYNC
import android.net.Uri
import android.os.Build
import android.os.Handler
import android.os.Looper
import java.io.File
import java.util.concurrent.Executors

private const val MAX_RUNNING = 3
private const val FRAME_TIME_US = 1_000_000L
private const val FRAME_SIZE = 512
private const val JPEG_QUALITY = 80

internal object VideoFrames {
  private class Job(val file: MediaFile) {
    val listeners = LinkedHashSet<(VideoFrame?) -> Unit>()
    var isRunning = false
  }

  private val main = Handler(Looper.getMainLooper())
  private val workers = Executors.newFixedThreadPool(MAX_RUNNING)
  private val frames = HashMap<String, VideoFrame>()
  private val jobs = LinkedHashMap<String, Job>()

  fun find(name: String): VideoFrame? = frames[name]

  fun request(file: MediaFile, listener: (VideoFrame?) -> Unit): () -> Unit {
    val job = jobs.getOrPut(file.name) { Job(file) }
    job.listeners += listener
    runNext()
    return {
      job.listeners -= listener
      if (job.listeners.isEmpty() && !job.isRunning) jobs.remove(file.name, job)
    }
  }

  private fun runNext() {
    if (jobs.values.count(Job::isRunning) >= MAX_RUNNING) return
    val job = jobs.values.lastOrNull { !it.isRunning } ?: return
    job.isRunning = true
    workers.execute {
      val frame = runCatching { read(job.file) }.getOrNull()
      main.post { finish(job, frame) }
    }
  }

  private fun finish(job: Job, frame: VideoFrame?) {
    jobs -= job.file.name
    if (frame != null) frames[job.file.name] = frame
    job.listeners.toList().forEach { it(frame) }
    runNext()
  }

  private fun read(file: MediaFile): VideoFrame {
    val folder = File(Images.context.cacheDir, "videoFrames/${file.name}")
    val image = folder.listFiles()?.firstOrNull { it.extension == "jpg" } ?: extract(file.uri, folder)
    return VideoFrame(image, image.nameWithoutExtension.toLong())
  }

  private fun extract(uri: String, folder: File): File {
    val retriever = MediaMetadataRetriever()
    try {
      if (uri.startsWith("http")) retriever.setDataSource(uri, emptyMap())
      else retriever.setDataSource(Images.context, Uri.parse(uri))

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
