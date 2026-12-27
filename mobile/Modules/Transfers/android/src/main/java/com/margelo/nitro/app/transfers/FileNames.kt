package com.margelo.nitro.app.transfers

import android.content.ContentResolver
import android.net.Uri
import android.provider.OpenableColumns
import android.webkit.MimeTypeMap
import java.io.File

internal object FileNames {
  fun read(resolver: ContentResolver, uri: Uri, mimeType: String): String {
    val name = (if (uri.scheme == "file") uri.lastPathSegment else query(resolver, uri)) ?: "file"
    val extension = MimeTypeMap.getSingleton().getExtensionFromMimeType(mimeType)
    return if (File(name).extension.isEmpty() && extension != null) "$name.$extension" else name
  }

  private fun query(resolver: ContentResolver, uri: Uri) =
    resolver.query(uri, arrayOf(OpenableColumns.DISPLAY_NAME), null, null, null)?.use {
      if (it.moveToFirst()) it.getString(0) else null
    }
}
