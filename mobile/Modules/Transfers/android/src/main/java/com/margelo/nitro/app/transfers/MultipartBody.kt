package com.margelo.nitro.app.transfers

import android.content.ContentResolver
import android.net.Uri
import android.provider.OpenableColumns
import android.webkit.MimeTypeMap
import java.io.File
import java.io.FileInputStream
import java.nio.ByteBuffer
import java.util.UUID
import org.chromium.net.UploadDataProvider
import org.chromium.net.UploadDataSink

internal class MultipartBody(
  private val resolver: ContentResolver,
  private val uri: Uri,
  private val mimeType: String,
  private val progress: ProgressReporter,
) : UploadDataProvider() {
  private val boundary = "feridinha-${UUID.randomUUID()}"
  private val descriptor = checkNotNull(resolver.openAssetFileDescriptor(uri, "r")) { "The file is gone" }
  private val fileSize = descriptor.length
  private val head =
    ("--$boundary\r\nContent-Disposition: form-data; name=\"file\"; filename=\"${readFileName()}\"\r\n" +
      "Content-Type: $mimeType\r\n\r\n").toByteArray()
  private val tail = "\r\n--$boundary--\r\n".toByteArray()
  private val parts = arrayOf(ByteBuffer.wrap(head), ByteBuffer.wrap(tail))
  private var input: FileInputStream = descriptor.createInputStream()
  private var sent = 0L

  val contentType = "multipart/form-data; boundary=$boundary"

  init {
    check(fileSize >= 0) { "The file has no size" }
  }

  override fun getLength() = head.size + fileSize + tail.size

  override fun read(sink: UploadDataSink, buffer: ByteBuffer) {
    val start = buffer.position()
    fill(parts[0], buffer)
    while (!parts[0].hasRemaining() && buffer.hasRemaining()) if (input.channel.read(buffer) <= 0) break
    val fileSent = sent + buffer.position() - start - head.size
    if (fileSent >= fileSize) fill(parts[1], buffer)
    sent += buffer.position() - start
    progress.report(sent, length)
    sink.onReadSucceeded(false)
  }

  override fun rewind(sink: UploadDataSink) {
    input.close()
    input = checkNotNull(resolver.openAssetFileDescriptor(uri, "r")).createInputStream()
    parts.forEach { it.rewind() }
    sent = 0
    sink.onRewindSucceeded()
  }

  override fun close() {
    input.close()
    descriptor.close()
  }

  private fun fill(source: ByteBuffer, target: ByteBuffer) {
    if (!source.hasRemaining() || !target.hasRemaining()) return
    val slice = source.duplicate()
    slice.limit(source.position() + minOf(source.remaining(), target.remaining()))
    target.put(slice)
    source.position(slice.position())
  }

  private fun readFileName(): String {
    val name = (if (uri.scheme == "file") uri.lastPathSegment else queryName()) ?: "file"
    val extension = MimeTypeMap.getSingleton().getExtensionFromMimeType(mimeType)
    val fullName = if (File(name).extension.isEmpty() && extension != null) "$name.$extension" else name
    return fullName.replace(Regex("[\"\\r\\n]"), "_")
  }

  private fun queryName() =
    resolver.query(uri, arrayOf(OpenableColumns.DISPLAY_NAME), null, null, null)?.use {
      if (it.moveToFirst()) it.getString(0) else null
    }
}
