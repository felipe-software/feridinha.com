package com.margelo.nitro.app.media

import android.content.Context
import android.view.ViewGroup
import androidx.recyclerview.widget.LinearLayoutManager
import androidx.recyclerview.widget.LinearSnapHelper
import androidx.recyclerview.widget.RecyclerView
import kotlin.math.abs
import kotlin.math.roundToInt

private const val ITEM_WIDTH = 34
private const val ITEM_HEIGHT = 36
private const val ITEM_GAP = 3
private const val CURRENT_SCALE = 1.25f
private const val CURRENT_MARGIN = 8f
private const val OTHER_OPACITY = 0.6f
private const val REST_DISTANCE = 0.02f

internal class PhotoStripView(context: Context) : RecyclerView(context) {
  var deck: HybridPhotoDeck? = null
    set(value) {
      if (field === value) return
      field = value
      value?.strip = this
      adapter = value?.let(::Thumbs)
      value?.let { showPosition(it.position) }
    }

  private val density = resources.displayMetrics.density
  private val itemWidth = (ITEM_WIDTH * density).roundToInt()
  private val itemHeight = (ITEM_HEIGHT * density).roundToInt()
  private val gap = (ITEM_GAP * density).roundToInt()
  private val step = itemWidth + gap
  private val manager = LinearLayoutManager(context, HORIZONTAL, false)

  init {
    layoutManager = manager
    itemAnimator = null
    overScrollMode = OVER_SCROLL_NEVER
    clipToPadding = false
    clipChildren = false
    setHasFixedSize(true)
    FreeSnapHelper().attachToRecyclerView(this)
    addOnScrollListener(object : OnScrollListener() {
      override fun onScrollStateChanged(view: RecyclerView, state: Int) {
        if (state == SCROLL_STATE_DRAGGING) deck?.startScrubbing()
        if (state == SCROLL_STATE_IDLE) rest()
      }

      override fun onScrolled(view: RecyclerView, deltaX: Int, deltaY: Int) {
        getPosition()?.let { deck?.scrub(it) }
        emphasize()
      }
    })
  }

  fun showPosition(position: Float) {
    val current = getPosition()
    if (current == null || abs(position - current) > 2) {
      val index = position.toInt()
      manager.scrollToPositionWithOffset(index, -((position - index) * step).roundToInt())
    } else {
      scrollBy(((position - current) * step).roundToInt(), 0)
    }
    emphasize()
  }

  fun glideTo(position: Int) {
    val current = getPosition() ?: return showPosition(position.toFloat())
    smoothScrollBy(((position - current) * step).roundToInt(), 0)
  }

  private fun rest() {
    val position = getPosition() ?: return
    if (abs(position - position.roundToInt()) < REST_DISTANCE) deck?.finishScrubbing()
  }

  private fun getPosition(): Float? {
    val view = getChildAt(0) ?: return null
    val index = getChildAdapterPosition(view).takeIf { it != NO_POSITION } ?: return null
    return index + (paddingLeft - view.left + gap / 2) / step.toFloat()
  }

  private fun emphasize() {
    val position = deck?.position ?: return
    for (child in 0 until childCount) {
      val view = getChildAt(child)
      val side = (getChildAdapterPosition(view) - position).coerceIn(-1f, 1f)
      val closeness = 1 - abs(side)
      val scale = mix(1f, CURRENT_SCALE, closeness)
      view.alpha = mix(OTHER_OPACITY, 1f, closeness)
      view.translationX = side * CURRENT_MARGIN * density
      view.scaleX = scale
      view.scaleY = scale
    }
  }

  override fun onSizeChanged(width: Int, height: Int, oldWidth: Int, oldHeight: Int) {
    super.onSizeChanged(width, height, oldWidth, oldHeight)
    val side = (width - step) / 2
    val top = (height - itemHeight) / 2
    setPadding(side, top, side, top)
    deck?.let { showPosition(it.position) }
  }

  override fun onLayout(changed: Boolean, left: Int, top: Int, right: Int, bottom: Int) {
    super.onLayout(changed, left, top, right, bottom)
    emphasize()
  }

  override fun onChildAttachedToWindow(child: android.view.View) {
    super.onChildAttachedToWindow(child)
    emphasize()
  }

  // LinearSnapHelper flings at a constant speed, so a fast flick never slows down. This keeps the normal fling.
  private class FreeSnapHelper : LinearSnapHelper() {
    override fun onFling(velocityX: Int, velocityY: Int) = false
  }

  private inner class Thumbs(private val deck: HybridPhotoDeck) : Adapter<ThumbHolder>() {
    override fun getItemCount() = deck.shownFiles.size

    override fun onCreateViewHolder(parent: ViewGroup, type: Int): ThumbHolder {
      val thumb = ThumbView(parent.context)
      thumb.isCompact = true
      thumb.setBackgroundColor(MediaColors.SURFACE)
      thumb.importantForAccessibility = IMPORTANT_FOR_ACCESSIBILITY_NO
      thumb.layoutParams = LayoutParams(itemWidth, itemHeight).apply { setMargins(gap / 2, 0, gap - gap / 2, 0) }
      return ThumbHolder(thumb).also { holder ->
        thumb.setOnClickListener { deck.select(holder.bindingAdapterPosition) }
      }
    }

    override fun onBindViewHolder(holder: ThumbHolder, index: Int) {
      holder.thumb.file = deck.shownFiles[index]
    }
  }

  private class ThumbHolder(val thumb: ThumbView) : ViewHolder(thumb)
}
