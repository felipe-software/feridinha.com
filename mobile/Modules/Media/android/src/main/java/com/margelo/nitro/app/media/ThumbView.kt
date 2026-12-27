package com.margelo.nitro.app.media

import android.content.Context
import android.content.res.ColorStateList
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.LinearGradient
import android.graphics.Matrix
import android.graphics.Paint
import android.graphics.Shader
import android.graphics.drawable.ColorDrawable
import android.graphics.drawable.RippleDrawable
import android.os.SystemClock
import android.view.View
import android.view.accessibility.AccessibilityNodeInfo
import android.widget.Button
import com.margelo.nitro.app.controls.TextFamily
import com.margelo.nitro.app.controls.TextFonts

private const val FADE = 150f
private const val FILE_GLYPH = 28f
private const val COMPACT_FILE_GLYPH = 18f
private const val FILE_GAP = 4f
private const val TEXT_SIZE = 12f
private const val PILL_HEIGHT = 40f
private const val PILL_LINE = 16f
private const val PILL_GLYPH = 11f
private const val PILL_GLYPH_GAP = 4f
private const val PILL_SIDE = 6f
private const val PILL_BOTTOM = 4f
private const val PILL_SHADE = 0xB3

internal class ThumbView(context: Context) : View(context) {
  var group: String? = null
  var isCompact = false

  var hasDuration = false
    set(value) {
      if (field == value) return
      field = value
      watchDuration()
    }

  var file: MediaFile? = null
    set(value) {
      if (field == value) return
      field = value
      reload()
    }

  var attempt = 0.0
    set(value) {
      if (field == value) return
      field = value
      if (isEmpty && file?.kind != MediaKind.FILE) reload()
    }

  private val density = resources.displayMetrics.density
  private val loader = ThumbLoader(::show, ::showEmpty)
  private val matrix = Matrix()
  private val imagePaint = Paint(Paint.FILTER_BITMAP_FLAG)
  private val textPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
    color = MediaColors.FOREGROUND
    textSize = TEXT_SIZE * density
    typeface = TextFonts.find(TextFamily.INTER, 700)
  }
  private val shadePaint = Paint()
  private val surfacePaint = Paint().apply { color = MediaColors.SURFACE }

  private var bitmap: Bitmap? = null
  private var shownAt = 0L
  private var isEmpty = false
  private var duration: String? = null
  private var stopDuration: (() -> Unit)? = null

  fun setPress(onPress: (() -> Unit)?) {
    if (onPress == null) {
      setOnClickListener(null)
      isClickable = false
      foreground = null
      return
    }
    setOnClickListener { onPress() }
    if (foreground == null) {
      foreground = RippleDrawable(ColorStateList.valueOf(MediaColors.RIPPLE), null, ColorDrawable(Color.WHITE))
    }
  }

  private fun reload() {
    bitmap = null
    isEmpty = false
    invalidate()
    val next = file
    if (next == null || !isAttachedToWindow) loader.clear() else loader.load(next)
    watchDuration()
  }

  private fun watchDuration() {
    stopDuration?.invoke()
    stopDuration = null
    val video = file?.takeIf { hasDuration && it.kind == MediaKind.VIDEO && isAttachedToWindow }
    val known = video?.let { VideoFrames.find(it.name) }
    duration = known?.let { formatDuration(it.duration) }
    if (video == null || known != null) return
    stopDuration = VideoFrames.request(video) { frame ->
      duration = frame?.let { formatDuration(it.duration) }
      invalidate()
    }
  }

  private fun show(next: Bitmap, isInstant: Boolean) {
    bitmap = next
    isEmpty = false
    shownAt = if (isInstant) 0 else SystemClock.uptimeMillis()
    matrix.cover(next.width, next.height, width, height)
    invalidate()
  }

  private fun showEmpty(isMissing: Boolean) {
    bitmap = null
    isEmpty = isMissing
    invalidate()
  }

  override fun onAttachedToWindow() {
    super.onAttachedToWindow()
    if (group != null) ThumbCells.add(this)
    if (bitmap == null) reload()
  }

  override fun onDetachedFromWindow() {
    super.onDetachedFromWindow()
    ThumbCells.remove(this)
    stopDuration?.invoke()
    stopDuration = null
    loader.clear()
  }

  override fun onSizeChanged(width: Int, height: Int, oldWidth: Int, oldHeight: Int) {
    super.onSizeChanged(width, height, oldWidth, oldHeight)
    bitmap?.let { matrix.cover(it.width, it.height, width, height) }
    val shade = (PILL_SHADE shl 24) or (MediaColors.BASE_DARK and 0xFFFFFF)
    val clear = MediaColors.BASE_DARK and 0xFFFFFF
    val bottom = height.toFloat()
    shadePaint.shader = LinearGradient(0f, bottom - PILL_HEIGHT * density, 0f, bottom, clear, shade, Shader.TileMode.CLAMP)
  }

  override fun hasOverlappingRendering() = false

  override fun getContentDescription(): CharSequence = NO_CAPTURE

  override fun onInitializeAccessibilityNodeInfo(info: AccessibilityNodeInfo) {
    super.onInitializeAccessibilityNodeInfo(info)
    info.contentDescription = file?.label
  }

  override fun getAccessibilityClassName(): CharSequence = Button::class.java.name

  override fun onDraw(canvas: Canvas) {
    if (ThumbCells.flying === this) return
    if (isEmpty) return drawFile(canvas)
    bitmap?.let { drawImage(canvas, it) }
    duration?.let { drawDuration(canvas, it) }
  }

  private fun drawImage(canvas: Canvas, image: Bitmap) {
    val shown = ((SystemClock.uptimeMillis() - shownAt) / FADE).coerceAtMost(1f)
    imagePaint.alpha = (shown * 255).toInt()
    val save = canvas.save()
    canvas.clipRect(0, 0, width, height)
    canvas.drawBitmap(image, matrix, imagePaint)
    canvas.restoreToCount(save)
    if (shown < 1f) postInvalidateOnAnimation()
  }

  private fun drawDuration(canvas: Canvas, text: String) {
    canvas.drawRect(0f, height - PILL_HEIGHT * density, width.toFloat(), height.toFloat(), shadePaint)
    val left = width - PILL_SIDE * density - textPaint.measureText(text)
    val metrics = textPaint.fontMetrics
    val center = height - (PILL_BOTTOM + PILL_LINE / 2) * density
    val glyphSize = PILL_GLYPH * density
    canvas.drawText(text, left, center - (metrics.ascent + metrics.descent) / 2, textPaint)
    Glyphs.PLAY.draw(canvas, left - glyphSize - PILL_GLYPH_GAP * density, center - glyphSize / 2, glyphSize, textPaint)
  }

  private fun drawFile(canvas: Canvas) {
    canvas.drawRect(0f, 0f, width.toFloat(), height.toFloat(), surfacePaint)
    if (isCompact) {
      val size = COMPACT_FILE_GLYPH * density
      return Glyphs.FILE.draw(canvas, (width - size) / 2, (height - size) / 2, size, textPaint)
    }
    val size = FILE_GLYPH * density
    val metrics = textPaint.fontMetrics
    val textHeight = metrics.descent - metrics.ascent
    val top = (height - size - FILE_GAP * density - textHeight) / 2
    Glyphs.FILE.draw(canvas, (width - size) / 2, top, size, textPaint)
    val extension = file?.name.orEmpty().substringAfterLast('.').uppercase()
    val baseline = top + size + FILE_GAP * density - metrics.ascent
    canvas.drawText(extension, (width - textPaint.measureText(extension)) / 2, baseline, textPaint)
  }
}
