package com.margelo.nitro.app.media

import android.content.Context
import android.graphics.Canvas
import android.graphics.ColorMatrix
import android.graphics.ColorMatrixColorFilter
import android.graphics.Matrix
import android.graphics.drawable.Animatable
import android.graphics.drawable.Drawable
import android.view.View
import android.view.accessibility.AccessibilityNodeInfo
import com.bumptech.glide.request.target.CustomTarget
import com.bumptech.glide.request.transition.Transition

private const val BOOST = 1.2f
private const val OFFSET = 127.5f * (1 - BOOST)

// Same as `contrast(1.2) saturate(1.2)` on the site.
private val PIXEL_ART_COLORS = ColorMatrixColorFilter(
  ColorMatrix(
    floatArrayOf(
      BOOST, 0f, 0f, 0f, OFFSET,
      0f, BOOST, 0f, 0f, OFFSET,
      0f, 0f, BOOST, 0f, OFFSET,
      0f, 0f, 0f, 1f, 0f,
    ),
  ).apply { postConcat(ColorMatrix().apply { setSaturation(BOOST) }) },
)

internal class PictureView(context: Context) : View(context) {
  var onReady: (Float) -> Unit = {}
  var onFail: () -> Unit = {}

  var uri: String? = null
    set(value) {
      if (field == value) return
      field = value
      load()
    }

  var isPixelArt = false
    set(value) {
      if (field == value) return
      field = value
      picture?.let(::filter)
      invalidate()
    }

  private val matrix = Matrix()
  private var picture: Drawable? = null
  private var target: CustomTarget<Drawable>? = null

  private fun load() {
    target?.let(Images.manager::clear)
    target = null
    val source = uri ?: return
    if (!isAttachedToWindow) return
    val screen = resources.displayMetrics
    val next = object : CustomTarget<Drawable>() {
      override fun onResourceReady(resource: Drawable, transition: Transition<in Drawable>?) = show(resource)

      override fun onLoadCleared(placeholder: Drawable?) = show(null)

      override fun onLoadFailed(errorDrawable: Drawable?) = onFail()
    }
    target = next
    Images.picture(source, screen.widthPixels, screen.heightPixels).into(next)
  }

  private fun show(next: Drawable?) {
    picture?.callback = null
    picture = next
    invalidate()
    if (next == null) return
    next.callback = this
    next.setBounds(0, 0, next.intrinsicWidth, next.intrinsicHeight)
    filter(next)
    (next as? Animatable)?.start()
    fit()
    onReady(next.intrinsicWidth / next.intrinsicHeight.toFloat())
  }

  private fun filter(shown: Drawable) {
    shown.isFilterBitmap = !isPixelArt
    shown.colorFilter = if (isPixelArt) PIXEL_ART_COLORS else null
  }

  private fun fit() {
    val shown = picture ?: return
    matrix.cover(shown.intrinsicWidth, shown.intrinsicHeight, width, height)
  }

  override fun onAttachedToWindow() {
    super.onAttachedToWindow()
    load()
  }

  override fun onDetachedFromWindow() {
    super.onDetachedFromWindow()
    target?.let(Images.manager::clear)
    target = null
  }

  override fun onSizeChanged(width: Int, height: Int, oldWidth: Int, oldHeight: Int) {
    super.onSizeChanged(width, height, oldWidth, oldHeight)
    fit()
  }

  override fun verifyDrawable(drawable: Drawable) = drawable === picture || super.verifyDrawable(drawable)

  override fun getContentDescription(): CharSequence = NO_CAPTURE

  override fun onInitializeAccessibilityNodeInfo(info: AccessibilityNodeInfo) {
    super.onInitializeAccessibilityNodeInfo(info)
    info.contentDescription = null
  }

  override fun onDraw(canvas: Canvas) {
    val shown = picture ?: return
    canvas.clipRect(0, 0, width, height)
    canvas.concat(matrix)
    shown.draw(canvas)
  }
}
