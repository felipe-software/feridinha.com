package com.margelo.nitro.app.media

import android.graphics.Bitmap
import android.graphics.drawable.Drawable
import android.net.Uri
import com.bumptech.glide.load.DataSource
import com.bumptech.glide.load.engine.GlideException
import com.bumptech.glide.request.RequestListener
import com.bumptech.glide.request.target.CustomTarget
import com.bumptech.glide.request.target.Target
import com.bumptech.glide.request.transition.Transition

internal class ThumbLoader(private val onShow: (Bitmap, Boolean) -> Unit, private val onEmpty: (Boolean) -> Unit) {
  private var target: Target<Bitmap>? = null
  private var stopFrame: (() -> Unit)? = null

  fun load(file: MediaFile) {
    clear()
    val isLocal = file.thumb == null
    when (file.kind) {
      MediaKind.IMAGE -> loadFirst(file, listOfNotNull(file.thumb, file.uri)) { onEmpty(true) }
      MediaKind.VIDEO -> if (isLocal) loadFrame(file) else loadFirst(file, listOfNotNull(file.thumb)) { loadFrame(file) }
      MediaKind.FILE -> onEmpty(true)
    }
  }

  fun clear() {
    stopFrame?.invoke()
    stopFrame = null
    target?.let(Images.manager::clear)
    target = null
  }

  private fun loadFirst(file: MediaFile, sources: List<String>, onFail: () -> Unit) {
    val source = sources.firstOrNull() ?: return onFail()
    var isInstant = false
    val next = object : CustomTarget<Bitmap>(Images.thumbSize, Images.thumbSize) {
      override fun onResourceReady(bitmap: Bitmap, transition: Transition<in Bitmap>?) {
        MediaRatios.keep(file.name, bitmap.width, bitmap.height)
        onShow(bitmap, isInstant)
      }

      override fun onLoadCleared(placeholder: Drawable?) = onEmpty(false)

      override fun onLoadFailed(errorDrawable: Drawable?) {
        if (target === this) loadFirst(file, sources.drop(1), onFail)
      }
    }
    target = next
    Images.thumb(source).listener(object : RequestListener<Bitmap> {
      override fun onResourceReady(
        resource: Bitmap,
        model: Any,
        target: Target<Bitmap>?,
        dataSource: DataSource,
        isFirstResource: Boolean,
      ): Boolean {
        isInstant = dataSource == DataSource.MEMORY_CACHE
        return false
      }

      override fun onLoadFailed(error: GlideException?, model: Any?, target: Target<Bitmap>, isFirstResource: Boolean) = false
    }).into(next)
  }

  private fun loadFrame(file: MediaFile) {
    val show = { frame: VideoFrame? ->
      if (frame == null) onEmpty(true) else loadFirst(file, listOf(Uri.fromFile(frame.file).toString())) { onEmpty(true) }
    }
    val known = VideoFrames.find(file.name)
    if (known != null) show(known) else stopFrame = VideoFrames.request(file, show)
  }
}
