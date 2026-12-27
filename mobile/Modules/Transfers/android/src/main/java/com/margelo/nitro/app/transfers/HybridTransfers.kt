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
      val file = getLocalFile(uri, mimeType)
      val sharedUri = MediaFolder.toSharedUri(file)
      val intent = Intent(Intent.ACTION_SEND).setType(mimeType).putExtra(Intent.EXTRA_STREAM, sharedUri)
      intent.clipData = ClipData.newUri(activity.contentResolver, file.name, sharedUri)
      intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
      activity.startActivity(Intent.createChooser(intent, null))
    }

    private suspend fun getLocalFile(uri: String, mimeType: String): File =
      withContext(Dispatchers.IO) { MediaFolder.toLocalFile(Uri.parse(uri), mimeType) }

    private fun describe(uri: Uri): PickedFile {
      val resolver = AndroidHost.context.applicationContext.contentResolver
      val size = resolver.openAssetFileDescriptor(uri, "r")?.use { it.length } ?: 0
      return PickedFile(uri.toString(), resolver.getType(uri) ?: "image/jpeg", size.toDouble())
    }
  }
}
