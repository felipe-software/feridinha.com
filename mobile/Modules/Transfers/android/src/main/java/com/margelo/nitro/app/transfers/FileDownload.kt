package com.margelo.nitro.app.transfers

import com.margelo.nitro.core.Promise
import com.margelo.nitro.networking.CronetTransport
import com.margelo.nitro.renderer.AndroidHost
import java.io.File
import java.io.FileOutputStream
import java.io.IOException
import java.nio.ByteBuffer
import java.util.concurrent.Executors
import org.chromium.net.CronetException
import org.chromium.net.UrlRequest
import org.chromium.net.UrlResponseInfo

private const val BUFFER_SIZE = 128 * 1024

internal class FileDownload(
  private val target: File,
  private val expectedSize: Long,
  private val progress: ProgressReporter,
  private val answer: Promise<String>,
) : UrlRequest.Callback() {
  private val partial = MediaFolder.fileOf("${target.name}.part")
  private var output: FileOutputStream? = null
  private var total = 0L

  override fun onRedirectReceived(request: UrlRequest, info: UrlResponseInfo, location: String) = request.followRedirect()

  override fun onResponseStarted(request: UrlRequest, info: UrlResponseInfo) {
    if (info.httpStatusCode !in 200..299) {
      fail(IOException("The download answered ${info.httpStatusCode}"))
      return request.cancel()
    }
    total = info.allHeaders["content-length"]?.firstOrNull()?.toLongOrNull() ?: expectedSize
    output = FileOutputStream(partial)
    request.read(ByteBuffer.allocateDirect(BUFFER_SIZE))
  }

  override fun onReadCompleted(request: UrlRequest, info: UrlResponseInfo, buffer: ByteBuffer) {
    val channel = checkNotNull(output).channel
    buffer.flip()
    while (buffer.hasRemaining()) channel.write(buffer)
    progress.report(channel.position(), total)
    buffer.clear()
    request.read(buffer)
  }

  override fun onSucceeded(request: UrlRequest, info: UrlResponseInfo) {
    output?.close()
    if (partial.renameTo(target)) answer.resolve("file://${target.path}")
    else fail(IOException("The download was not saved"))
  }

  override fun onFailed(request: UrlRequest, info: UrlResponseInfo?, error: CronetException) = fail(error)

  private fun fail(error: Throwable) {
    output?.close()
    partial.delete()
    answer.reject(error)
  }

  companion object {
    private val executor = Executors.newCachedThreadPool()

    fun start(url: String, name: String, size: Long, progress: ProgressReporter): Promise<String> {
      val answer = Promise<String>()
      CronetTransport.initialize(AndroidHost.context.applicationContext)
      CronetTransport.start(
        { engine ->
          val target = MediaFolder.fileOf(name)
          if (target.exists()) return@start answer.resolve("file://${target.path}")
          val download = FileDownload(target, size, progress, answer)
          engine.newUrlRequestBuilder(url, download, executor).disableCache().build().start()
        },
        { answer.reject(it) },
      )
      return answer
    }
  }
}
