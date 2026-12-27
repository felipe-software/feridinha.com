package com.margelo.nitro.app.media

import android.graphics.Bitmap
import android.graphics.drawable.Drawable
import android.net.Uri
import com.bumptech.glide.Glide
import com.bumptech.glide.RequestBuilder
import com.bumptech.glide.RequestManager
import com.bumptech.glide.load.engine.DiskCacheStrategy
import com.bumptech.glide.load.model.GlideUrl
import com.bumptech.glide.load.model.LazyHeaders
import com.bumptech.glide.load.resource.bitmap.DownsampleStrategy
import com.margelo.nitro.networking.CronetTransport
import com.margelo.nitro.renderer.AndroidHost
import java.io.InputStream
import kotlin.math.ceil

private const val COLUMNS = 3f
private const val MAX_SIDE = 4096

internal object Images {
  private val headers = LazyHeaders.Builder().addHeader("Accept", "image/webp,*/*").build()

  val context = AndroidHost.context.applicationContext

  val manager: RequestManager by lazy {
    CronetTransport.initialize(context)
    Glide.get(context).registry.replace(GlideUrl::class.java, InputStream::class.java, CronetLoader.Factory())
    Glide.with(context)
  }

  val thumbSize = ceil(context.resources.displayMetrics.run { minOf(widthPixels, heightPixels) } / COLUMNS).toInt()

  fun thumb(uri: String): RequestBuilder<Bitmap> = manager.asBitmap()
    .load(toModel(uri))
    .override(thumbSize)
    .downsample(DownsampleStrategy.CENTER_OUTSIDE)
    .dontTransform()
    .diskCacheStrategy(DiskCacheStrategy.DATA)

  fun picture(uri: String, width: Int, height: Int): RequestBuilder<Drawable> = manager.asDrawable()
    .load(toModel(uri))
    .override(width, height)
    .downsample(DownsampleStrategy.CENTER_INSIDE)
    .dontTransform()
    .diskCacheStrategy(DiskCacheStrategy.DATA)

  fun fullPicture(uri: String) = picture(uri, MAX_SIDE, MAX_SIDE)

  private fun toModel(uri: String): Any = if (uri.startsWith("http")) GlideUrl(uri, headers) else Uri.parse(uri)
}
