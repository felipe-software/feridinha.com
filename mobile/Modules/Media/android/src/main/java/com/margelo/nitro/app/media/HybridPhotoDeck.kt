package com.margelo.nitro.app.media

import com.margelo.nitro.core.Callback
import com.margelo.nitro.core.ErrorSource
import com.margelo.nitro.core.callOnUI
import kotlin.math.abs
import kotlin.math.roundToInt

private const val REST_DISTANCE = 0.005f

class HybridPhotoDeck private constructor(files: List<MediaFile>, start: Int, internal val group: String) :
  HybridPhotoDeckSpec() {
  internal var shownFiles = files
    private set
  internal var position = start.toFloat()
    private set
  internal var nearest = start
    private set

  internal var pager: PhotoPagerView? = null
  internal var strip: PhotoStripView? = null

  private val video = DeckVideo { onPlayback?.callOnUI(it, ErrorSource.UI_CALLBACK) }
  private var settled = start
  private var driver: PhotoDriver? = null
  private var isScrubbing = false
  private var isOpen = false

  override val index get() = nearest.toDouble()
  override var onIndexChange: Callback<(Double) -> Unit>? = null
  override var onSettle: Callback<(String) -> Unit>? = null
  override var onPlayback: Callback<(Playback) -> Unit>? = null

  override fun setFiles(files: Array<MediaFile>) {
    shownFiles = files.toList()
    val last = shownFiles.lastIndex
    if (last < 0) return
    val shown = nearest.coerceAtMost(last)
    position = shown.toFloat()
    nearest = shown
    settled = shown
    pager?.pages?.adapter?.notifyDataSetChanged()
    strip?.adapter?.notifyDataSetChanged()
    pager?.pages?.scrollToPosition(shown)
    strip?.showPosition(position)
    pager?.pages?.post(::update)
  }

  override fun close() {
    pager?.close()
  }

  override fun togglePlaying() = video.togglePlaying()

  override fun toggleMuted() = video.toggleMuted()

  override fun seek(progress: Double) = video.seek(progress.toFloat())

  internal fun startPaging() {
    driver = PhotoDriver.PAGER
    strip?.stopScroll()
    changeScrubbing(false)
  }

  internal fun page(next: Float) {
    if (driver != PhotoDriver.PAGER) return
    position = next
    strip?.showPosition(next)
    val shown = next.roundToInt()
    show(shown)
    if (abs(next - shown) < REST_DISTANCE) settle(shown)
  }

  internal fun startScrubbing() {
    driver = PhotoDriver.STRIP
    changeScrubbing(true)
  }

  internal fun scrub(next: Float) {
    if (driver == null || driver == PhotoDriver.PAGER) return
    position = next
    val shown = next.roundToInt().coerceIn(0, shownFiles.lastIndex)
    if (driver == PhotoDriver.TAP || shown == nearest) return
    show(shown)
    pager?.pages?.scrollToPosition(shown)
  }

  internal fun finishScrubbing() {
    if (driver != PhotoDriver.STRIP) return
    settle(nearest)
    changeScrubbing(false)
  }

  internal fun select(next: Int) {
    if (next !in shownFiles.indices || next == nearest) return
    changeScrubbing(false)
    if (abs(next - nearest) == 1) {
      driver = PhotoDriver.PAGER
      pager?.pages?.smoothScrollToPosition(next)
      return
    }
    driver = PhotoDriver.TAP
    pager?.pages?.scrollToPosition(next)
    show(next)
    settle(next)
    strip?.glideTo(next)
  }

  internal fun changeOpen(next: Boolean) {
    isOpen = next
    update()
  }

  internal fun unmute() = video.unmute()

  internal fun changeVisible(isVisible: Boolean) = video.changeVisible(isVisible)

  internal fun release() {
    isOpen = false
    video.release()
  }

  private fun changeScrubbing(next: Boolean) {
    if (isScrubbing == next) return
    isScrubbing = next
    update()
  }

  private fun show(next: Int) {
    if (next == nearest) return
    nearest = next
    onIndexChange?.callOnUI(next.toDouble(), ErrorSource.UI_CALLBACK)
    pager?.pages?.eachPage { if (it.file != shownFiles.getOrNull(next)) it.image.resetPose() }
  }

  private fun settle(next: Int) {
    if (next == settled) return
    settled = next
    pager?.pages?.post(::update)
  }

  private fun update() {
    val file = shownFiles.getOrNull(settled)
    val distance = abs(nearest - settled)
    val isInView = if (isScrubbing) distance == 0 else distance <= 1
    val isPlaying = isOpen && isInView && file?.kind == MediaKind.VIDEO
    val page = if (isPlaying) pager?.pages?.findPage(settled) else null
    video.show(file.takeIf { page != null }, page)
    val isLost = file != null && ThumbCells.findShown(group, file.name) == null
    if (isOpen && !isScrubbing && file != null && isLost) onSettle?.callOnUI(file.name, ErrorSource.UI_CALLBACK)
  }

  companion object : HybridPhotoDeckSpec.Companion {
    override fun constructor(files: Array<MediaFile>, index: Double, group: String) =
      HybridPhotoDeck(files.toList(), index.toInt(), group)
  }
}
