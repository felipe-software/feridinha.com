package com.margelo.nitro.app.media

import android.os.Handler
import android.os.Looper
import androidx.annotation.OptIn
import androidx.media3.common.AudioAttributes
import androidx.media3.common.C
import androidx.media3.common.Player
import androidx.media3.common.VideoSize
import androidx.media3.common.util.UnstableApi
import androidx.media3.exoplayer.ExoPlayer

private const val TICK = 250L

@OptIn(UnstableApi::class)
internal class DeckVideo(private val onPlayback: (Playback) -> Unit) : Player.Listener {
  private val handler = Handler(Looper.getMainLooper())
  private var player: ExoPlayer? = null
  private var file: MediaFile? = null
  private var page: PhotoPageView? = null
  private var isMuted = true
  private var isPaused = false

  fun show(next: MediaFile?, nextPage: PhotoPageView?) {
    if (file == next && page === nextPage) return
    page?.hideVideo()
    file = next
    page = nextPage
    if (next == null || nextPage == null) {
      player?.stop()
      player?.clearMediaItems()
      return
    }
    val shown = player ?: VideoPlayers.create(nextPage.context).also {
      it.addListener(this)
      player = it
    }
    shown.setVideoTextureView(nextPage.prepareVideo())
    shown.setMediaSource(VideoPlayers.sourceOf(next.uri))
    shown.prepare()
    shown.play()
  }

  fun togglePlaying() {
    val shown = player ?: return
    if (shown.isPlaying) shown.pause() else shown.play()
  }

  fun toggleMuted() {
    isMuted = !isMuted
    val sound = AudioAttributes.Builder().setUsage(C.USAGE_MEDIA).setContentType(C.AUDIO_CONTENT_TYPE_MOVIE).build()
    player?.setAudioAttributes(sound, !isMuted)
    player?.volume = if (isMuted) 0f else 1f
    report()
  }

  fun unmute() {
    if (file != null && isMuted) toggleMuted()
  }

  fun seek(progress: Float) {
    val shown = player ?: return
    val duration = shown.duration.takeIf { it > 0 } ?: return
    shown.seekTo((duration * progress).toLong())
    report()
  }

  fun changeVisible(isVisible: Boolean) {
    val shown = player ?: return
    if (isVisible && isPaused) shown.play()
    isPaused = !isVisible && shown.isPlaying
    if (!isVisible) shown.pause()
  }

  fun release() {
    handler.removeCallbacksAndMessages(null)
    player?.release()
    player = null
    page = null
    file = null
  }

  override fun onVideoSizeChanged(size: VideoSize) {
    val name = file?.name ?: return
    MediaRatios.keep(name, (size.width * size.pixelWidthHeightRatio).toInt(), size.height)
    page?.resizeVideo()
  }

  override fun onRenderedFirstFrame() {
    page?.showVideo()
  }

  override fun onIsPlayingChanged(isPlaying: Boolean) {
    page?.keepScreenOn = isPlaying
    tick()
  }

  private fun tick() {
    handler.removeCallbacksAndMessages(null)
    report()
    if (player?.isPlaying == true) handler.postDelayed(::tick, TICK)
  }

  private fun report() {
    val shown = player ?: return
    val duration = shown.duration.coerceAtLeast(0)
    onPlayback(Playback(shown.isPlaying, isMuted, shown.currentPosition.toDouble(), duration.toDouble()))
  }
}
