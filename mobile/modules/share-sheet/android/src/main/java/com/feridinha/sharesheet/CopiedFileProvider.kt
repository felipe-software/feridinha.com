package com.feridinha.sharesheet

import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import android.net.Uri
import androidx.core.content.FileProvider
import java.io.File

class CopiedFileProvider : FileProvider() {
  companion object {
    fun copy(context: Context, fileUri: String) {
      val file = File(requireNotNull(Uri.parse(fileUri).path))
      val sharedUri = getUriForFile(context, "${context.packageName}.CopiedFileProvider", file)
      val clip = ClipData.newUri(context.contentResolver, file.name, sharedUri)
      context.getSystemService(ClipboardManager::class.java).setPrimaryClip(clip)
    }
  }
}
