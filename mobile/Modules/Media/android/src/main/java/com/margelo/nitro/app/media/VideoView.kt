package com.margelo.nitro.app.media

import android.content.Context
import android.graphics.Rect
import android.view.TextureView
import android.view.View.MeasureSpec.EXACTLY
import android.view.View.MeasureSpec.makeMeasureSpec
import android.view.ViewGroup
import androidx.annotation.OptIn
import androidx.media3.common.Player
import androidx.media3.common.VideoSize
import androidx.media3.common.util.UnstableApi
import androidx.media3.exoplayer.ExoPlayer
import kotlin.math.max
import kotlin.math.roundToInt

@OptIn(UnstableApi::class)
internal class VideoView(context: Context) : ViewGroup(context), Player.Listener {
  var onReady: (Float) -> Unit = {}

  var uri: String? = null
    set(value) {
      if (field == value) return
      field = value
      if (isAttachedToWindow) play()
    }

  private val texture = TextureView(context).apply { tag = NO_CAPTURE }
  private var player: ExoPlayer? = null
  private var ratio = 0f

  init {
    addView(texture)
  }

  private fun play() {
    val source = uri ?: return
    val shown = player ?: VideoPlayers.create(context).also {
      it.addListener(this)
      it.setVideoTextureView(texture)
      player = it
    }
    shown.setMediaSource(VideoPlayers.sourceOf(source))
    shown.prepare()
    shown.play()
  }

  override fun onVideoSizeChanged(size: VideoSize) {
    if (size.height == 0) return
    ratio = size.width * size.pixelWidthHeightRatio / size.height
    placeTexture()
  }

  override fun onRenderedFirstFrame() {
    if (ratio > 0) onReady(ratio)
  }

  override fun onAttachedToWindow() {
    super.onAttachedToWindow()
    play()
  }

  override fun onDetachedFromWindow() {
    super.onDetachedFromWindow()
    player?.release()
    player = null
  }

  override fun onVisibilityAggregated(isVisible: Boolean) {
    super.onVisibilityAggregated(isVisible)
    player?.playWhenReady = isVisible
  }

  override fun onMeasure(widthMeasureSpec: Int, heightMeasureSpec: Int) =
    setMeasuredDimension(MeasureSpec.getSize(widthMeasureSpec), MeasureSpec.getSize(heightMeasureSpec))

  override fun onLayout(changed: Boolean, left: Int, top: Int, right: Int, bottom: Int) {
    clipBounds = Rect(0, 0, width, height)
    placeTexture()
  }

  private fun placeTexture() {
    val shownRatio = if (ratio > 0) ratio else width / height.coerceAtLeast(1).toFloat()
    val videoWidth = max(width.toFloat(), height * shownRatio).roundToInt()
    val videoHeight = max(height.toFloat(), width / shownRatio.coerceAtLeast(0.01f)).roundToInt()
    val left = (width - videoWidth) / 2
    val top = (height - videoHeight) / 2
    texture.measure(makeMeasureSpec(videoWidth, EXACTLY), makeMeasureSpec(videoHeight, EXACTLY))
    texture.layout(left, top, left + videoWidth, top + videoHeight)
  }
}
