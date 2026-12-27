package com.margelo.nitro.app.transfers

import android.content.ClipData
import android.content.ClipboardManager
import android.content.Intent
import android.net.Uri
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.activity.result.contract.ActivityResultContracts.PickVisualMedia.ImageAndVideo
import com.margelo.nitro.core.Callback
import com.margelo.nitro.core.Promise
import com.margelo.nitro.renderer.AndroidHost
import java.io.File
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.MainScope
import kotlinx.coroutines.withContext

class HybridTransfers : HybridTransfersSpec() {
  companion object : HybridTransfersSpec.Companion {
    private val scope = MainScope()
    private val activity get() = AndroidHost.activity

    override fun pickMedia(limit: Double): Promise<Array<PickedFile>> = Promise.async(scope) {
      val request = PickVisualMediaRequest(ImageAndVideo)
      val uris =
        if (limit > 1) ActivityResults.request(ActivityResultContracts.PickMultipleVisualMedia(limit.toInt()), request)
        else listOfNotNull(ActivityResults.request(ActivityResultContracts.PickVisualMedia(), request))
      withContext(Dispatchers.IO) { uris.map(::describe).toTypedArray() }
    }

    override fun pickFiles(limit: Double): Promise<Array<PickedFile>> = Promise.async(scope) {
      val uris = ActivityResults.request(ActivityResultContracts.OpenMultipleDocuments(), arrayOf("*/*"))
      withContext(Dispatchers.IO) { uris.take(limit.toInt()).map(::describe).toTypedArray() }
    }

    override fun readFile(uri: String): Promise<PickedFile> = Promise.async(scope) {
      withContext(Dispatchers.IO) { describe(Uri.parse(uri)) }
    }

    override fun download(
      url: String,
      name: String,
      size: Double,
      onProgress: Callback<(Double) -> Unit>,
    ): Promise<String> = FileDownload.start(url, name, size.toLong(), ProgressReporter(onProgress))

    override fun upload(request: UploadRequest, onProgress: Callback<(Double) -> Unit>): Promise<UploadAnswer> =
      FileUpload.start(request, ProgressReporter(onProgress))

    override fun saveToGallery(uri: String, mimeType: String): Promise<Boolean> = Promise.async(scope) {
      Gallery(activity).save(getLocalFile(uri, mimeType), mimeType)
    }

    override fun copyFile(uri: String, mimeType: String): Promise<Unit> = Promise.async(scope) {
      val file = getLocalFile(uri, mimeType)
      val clip = ClipData.newUri(activity.contentResolver, file.name, MediaFolder.toSharedUri(file))
      activity.getSystemService(ClipboardManager::class.java).setPrimaryClip(clip)
    }

    override fun shareFile(uri: String, mimeType: String): Promise<Unit> = Promise.async(scope) {
      openShareList(getLocalFile(uri, mimeType), mimeType, null)
    }

    override fun shareAsset(path: String, mimeType: String, title: String): Promise<Unit> = Promise.async(scope) {
      openShareList(withContext(Dispatchers.IO) { MediaFolder.copyAsset(path) }, mimeType, title)
    }

    private fun openShareList(file: File, mimeType: String, title: String?) {
      val sharedUri = MediaFolder.toSharedUri(file)
      val intent = Intent(Intent.ACTION_SEND).setType(mimeType).putExtra(Intent.EXTRA_STREAM, sharedUri)
      intent.putExtra(Intent.EXTRA_TITLE, title)
      intent.clipData = ClipData.newUri(activity.contentResolver, file.name, sharedUri)
      intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
      activity.startActivity(Intent.createChooser(intent, title))
    }

    private suspend fun getLocalFile(uri: String, mimeType: String): File =
      withContext(Dispatchers.IO) { MediaFolder.toLocalFile(Uri.parse(uri), mimeType) }

    private fun describe(uri: Uri): PickedFile {
      val resolver = AndroidHost.context.applicationContext.contentResolver
      val mimeType = resolver.getType(uri) ?: "application/octet-stream"
      val name = FileNames.read(resolver, uri, mimeType)
      val size = checkNotNull(resolver.openAssetFileDescriptor(uri, "r")) { "The file is gone" }.use { it.length }
      if (size >= 0) return PickedFile(uri.toString(), name, mimeType, size.toDouble())
      val copy = MediaFolder.toLocalFile(uri, mimeType)
      return PickedFile(Uri.fromFile(copy).toString(), name, mimeType, copy.length().toDouble())
    }
  }
}
