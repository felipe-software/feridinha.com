package com.margelo.nitro.app.transfers

import android.Manifest
import android.content.ContentValues
import android.content.Context
import android.content.pm.PackageManager
import android.media.MediaScannerConnection
import android.net.Uri
import android.os.Build
import android.os.Environment
import android.provider.MediaStore
import androidx.activity.result.contract.ActivityResultContracts
import androidx.annotation.RequiresApi
import androidx.core.content.ContextCompat
import java.io.File
import java.io.IOException
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

internal class Gallery(private val context: Context) {
  private val needsPermission = Build.VERSION.SDK_INT < Build.VERSION_CODES.Q

  suspend fun save(file: File, mimeType: String): Boolean {
    if (needsPermission && !requestPermission()) return false
    withContext(Dispatchers.IO) {
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) insert(file, mimeType) else copy(file, mimeType)
    }
    return true
  }

  private suspend fun requestPermission(): Boolean {
    val permission = Manifest.permission.WRITE_EXTERNAL_STORAGE
    val isGranted = ContextCompat.checkSelfPermission(context, permission) == PackageManager.PERMISSION_GRANTED
    return isGranted || ActivityResults.request(ActivityResultContracts.RequestPermission(), permission)
  }

  @RequiresApi(Build.VERSION_CODES.Q)
  private fun insert(file: File, mimeType: String) {
    val collection = when {
      mimeType.startsWith("video/") -> MediaStore.Video.Media.EXTERNAL_CONTENT_URI
      mimeType.startsWith("image/") -> MediaStore.Images.Media.EXTERNAL_CONTENT_URI
      else -> throw IOException("The gallery only keeps images and videos")
    }
    val values = ContentValues().apply {
      put(MediaStore.MediaColumns.DISPLAY_NAME, file.name)
      put(MediaStore.MediaColumns.MIME_TYPE, mimeType)
      put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_DCIM)
      put(MediaStore.MediaColumns.IS_PENDING, 1)
    }
    val resolver = context.contentResolver
    val item = resolver.insert(collection, values) ?: throw IOException("The gallery has no place for the file")
    try {
      resolver.openOutputStream(item).use { output -> file.inputStream().use { it.copyTo(checkNotNull(output)) } }
      resolver.update(item, ContentValues().apply { put(MediaStore.MediaColumns.IS_PENDING, 0) }, null, null)
    } catch (error: Exception) {
      resolver.delete(item, null, null)
      throw error
    }
  }

  @Suppress("DEPRECATION")
  private fun copy(file: File, mimeType: String) {
    val folder = Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DCIM).apply { mkdirs() }
    val saved = file.copyTo(File(folder, file.name), overwrite = true)
    MediaScannerConnection.scanFile(context, arrayOf(saved.path), arrayOf(mimeType), null)
  }
}
