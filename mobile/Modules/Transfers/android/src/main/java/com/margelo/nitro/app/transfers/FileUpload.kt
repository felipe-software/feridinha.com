package com.margelo.nitro.app.transfers

import android.net.Uri
import com.margelo.nitro.core.Promise
import com.margelo.nitro.networking.CronetTransport
import com.margelo.nitro.renderer.AndroidHost
import java.io.ByteArrayOutputStream
import java.nio.ByteBuffer
import java.nio.channels.Channels
import java.util.concurrent.Executors
import org.chromium.net.CronetException
import org.chromium.net.UrlRequest
import org.chromium.net.UrlResponseInfo

private const val BUFFER_SIZE = 16 * 1024

internal class FileUpload(private val answer: Promise<UploadAnswer>) : UrlRequest.Callback() {
  private val body = ByteArrayOutputStream()
  private val channel = Channels.newChannel(body)

  override fun onRedirectReceived(request: UrlRequest, info: UrlResponseInfo, location: String) = request.followRedirect()

  override fun onResponseStarted(request: UrlRequest, info: UrlResponseInfo) =
    request.read(ByteBuffer.allocateDirect(BUFFER_SIZE))

  override fun onReadCompleted(request: UrlRequest, info: UrlResponseInfo, buffer: ByteBuffer) {
    buffer.flip()
    channel.write(buffer)
    buffer.clear()
    request.read(buffer)
  }

  override fun onSucceeded(request: UrlRequest, info: UrlResponseInfo) =
    answer.resolve(UploadAnswer(info.httpStatusCode.toDouble(), body.toString("UTF-8")))

  override fun onFailed(request: UrlRequest, info: UrlResponseInfo?, error: CronetException) = answer.reject(error)

  companion object {
    private val executor = Executors.newCachedThreadPool()

    fun start(upload: UploadRequest, progress: ProgressReporter): Promise<UploadAnswer> {
      val answer = Promise<UploadAnswer>()
      val application = AndroidHost.context.applicationContext
      CronetTransport.initialize(application)
      CronetTransport.start(
        { engine ->
          val body = MultipartBody(application.contentResolver, Uri.parse(upload.uri), upload.mimeType, progress)
          val request = engine.newUrlRequestBuilder(upload.url, FileUpload(answer), executor)
            .setHttpMethod("POST")
            .addHeader("Content-Type", body.contentType)
            .addHeader("Accept-Language", upload.languageTag)
            .setUploadDataProvider(body, executor)
          upload.token?.let { request.addHeader("Authorization", "Bearer $it") }
          request.build().start()
        },
        { answer.reject(it) },
      )
      return answer
    }
  }
}
