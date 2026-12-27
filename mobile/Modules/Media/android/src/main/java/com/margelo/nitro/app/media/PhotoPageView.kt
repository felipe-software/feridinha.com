package com.margelo.nitro.app.media

import android.annotation.SuppressLint
import android.content.Context
import android.view.Gravity
import android.view.TextureView
import android.widget.FrameLayout
import com.margelo.nitro.app.controls.NO_CAPTURE
import kotlin.math.roundToInt

@SuppressLint("ViewConstructor")
internal class PhotoPageView(context: Context, private val pager: PhotoPagerView) : FrameLayout(context) {
  val image = PhotoImageView(context, this)

  var file: MediaFile? = null
    private set

  private var texture: TextureView? = null
  private var label: FileLabelView? = null

  init {
    tag = NO_CAPTURE
    addView(image, LayoutParams(LayoutParams.MATCH_PARENT, LayoutParams.MATCH_PARENT))
  }

  fun show(next: MediaFile) {
    if (file == next) return
    clear()
    file = next
    contentDescription = next.label
    image.setFraming(pager.framing, pager.isFramed, isAnimated = false)
    image.show(next)
    if (next.kind == MediaKind.FILE) showFile()
  }

  fun clear() {
    file = null
    image.clear()
    label?.let(::removeView)
    label = null
    hideVideo()
  }

  fun showFile() {
    val name = file?.name ?: return
    val next = label ?: FileLabelView(context).also {
      label = it
      addView(it, 0, LayoutParams(LayoutParams.MATCH_PARENT, LayoutParams.MATCH_PARENT))
    }
    next.show(name)
  }

  fun prepareVideo(): TextureView {
    hideVideo()
    val next = TextureView(context).apply { alpha = 0f }
    texture = next
    val pose = image.fullPose
    val height = (pose.width / image.ratio).roundToInt()
    addView(next, 1, LayoutParams(pose.width.roundToInt(), height, Gravity.CENTER))
    onPose()
    return next
  }

  fun showVideo() {
    texture?.alpha = 1f
  }

  fun hideVideo() {
    texture?.let(::removeView)
    texture = null
  }

  fun resizeVideo() {
    val shown = texture ?: return
    val pose = image.fullPose
    image.updateRatio()
    shown.layoutParams = LayoutParams(pose.width.roundToInt(), (pose.width / image.ratio).roundToInt(), Gravity.CENTER)
    onPose()
  }

  fun onPose() {
    val shown = texture ?: return
    val pose = image.pose
    val scale = pose.width / image.fullPose.width
    shown.scaleX = scale
    shown.scaleY = scale
    shown.translationX = pose.x - width / 2f
    shown.translationY = pose.y - height / 2f
  }

  fun onTap() = pager.toggleChrome()

  fun onZoomed(isZoomed: Boolean) = pager.showChrome(!isZoomed)
}
