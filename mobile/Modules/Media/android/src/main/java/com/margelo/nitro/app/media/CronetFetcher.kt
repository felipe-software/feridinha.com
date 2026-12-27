package com.margelo.nitro.app.media

import com.bumptech.glide.Priority
import com.bumptech.glide.load.DataSource
import com.bumptech.glide.load.HttpException
import com.bumptech.glide.load.data.DataFetcher
import com.bumptech.glide.load.model.GlideUrl
import com.margelo.nitro.networking.CronetTransport
import java.io.ByteArrayInputStream
import java.io.ByteArrayOutputStream
import java.io.InputStream
import java.nio.ByteBuffer
import java.nio.channels.Channels
import org.chromium.net.CronetException
import org.chromium.net.UrlRequest
import org.chromium.net.UrlResponseInfo

private const val BUFFER_SIZE = 64 * 1024

internal class CronetFetcher(private val url: GlideUrl) : DataFetcher<InputStream>, UrlRequest.Callback() {
  private val body = ByteArrayOutputStream(BUFFER_SIZE)
  private val channel = Channels.newChannel(body)
  private lateinit var answer: DataFetcher.DataCallback<in InputStream>

  @Volatile private var request: UrlRequest? = null
  @Volatile private var isCanceled = false

  override fun loadData(priority: Priority, callback: DataFetcher.DataCallback<in InputStream>) {
    answer = callback
    CronetTransport.start(
      { engine ->
        val next = engine.newUrlRequestBuilder(url.toStringUrl(), this, CronetTransport.directExecutor)
          .setPriority(if (priority >= Priority.NORMAL) UrlRequest.Builder.REQUEST_PRIORITY_LOW else UrlRequest.Builder.REQUEST_PRIORITY_MEDIUM)
          .disableCache()
          .allowDirectExecutor()
        url.headers.forEach { (name, value) -> next.addHeader(name, value) }
        request = next.build().also(UrlRequest::start)
        if (isCanceled) request?.cancel()
      },
      { callback.onLoadFailed(Exception(it)) },
    )
  }

  override fun onRedirectReceived(request: UrlRequest, info: UrlResponseInfo, location: String) = request.followRedirect()

  override fun onResponseStarted(request: UrlRequest, info: UrlResponseInfo) {
    if (info.httpStatusCode in 200..299) return request.read(ByteBuffer.allocateDirect(BUFFER_SIZE))
    request.cancel()
    answer.onLoadFailed(HttpException(info.httpStatusCode))
  }

  override fun onReadCompleted(request: UrlRequest, info: UrlResponseInfo, buffer: ByteBuffer) {
    buffer.flip()
    channel.write(buffer)
    buffer.clear()
    request.read(buffer)
  }

  override fun onSucceeded(request: UrlRequest, info: UrlResponseInfo) =
    answer.onDataReady(ByteArrayInputStream(body.toByteArray()))

  override fun onFailed(request: UrlRequest, info: UrlResponseInfo?, error: CronetException) = answer.onLoadFailed(error)

  override fun cleanup() = Unit

  override fun cancel() {
    isCanceled = true
    request?.cancel()
  }

  override fun getDataClass() = InputStream::class.java

  override fun getDataSource() = DataSource.REMOTE
}
