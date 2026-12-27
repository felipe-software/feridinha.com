package com.margelo.nitro.app.transfers

import android.content.Context
import android.content.ContextWrapper
import android.net.Uri
import androidx.core.content.FileProvider
import com.margelo.nitro.renderer.AndroidHost
import java.io.File

internal object MediaFolder {
  private val context: Context by lazy {
    val application = AndroidHost.context.applicationContext
    (application as? ContextWrapper)?.baseContext ?: application
  }
  private val folder by lazy { File(context.cacheDir, "media").apply { mkdirs() } }

  fun fileOf(name: String) = File(folder.apply { mkdirs() }, File(name).name)

  fun toLocalFile(uri: Uri, mimeType: String): File {
    if (uri.scheme == "file") return File(checkNotNull(uri.path))
    val extension = File(FileNames.read(context.contentResolver, uri, mimeType)).extension.ifEmpty { "bin" }
    val copy = fileOf("${uri.toString().hashCode().toUInt()}.$extension")
    if (copy.exists()) return copy
    val partial = fileOf("${copy.name}.part")
    context.contentResolver.openInputStream(uri).use { input ->
      partial.outputStream().use { checkNotNull(input).copyTo(it) }
    }
    check(partial.renameTo(copy)) { "The file was not copied" }
    return copy
  }

  fun copyAsset(path: String): File {
    val copy = fileOf(path)
    context.assets.open(path).use { input -> copy.outputStream().use { input.copyTo(it) } }
    return copy
  }

  fun toSharedUri(file: File): Uri =
    FileProvider.getUriForFile(context, "${context.packageName}.CopiedFileProvider", file)
}
