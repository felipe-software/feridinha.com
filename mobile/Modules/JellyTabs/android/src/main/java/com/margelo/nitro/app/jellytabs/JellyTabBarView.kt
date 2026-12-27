package com.margelo.nitro.app.jellytabs

import android.annotation.SuppressLint
import android.content.Context
import android.graphics.Bitmap
import android.graphics.Color
import android.provider.Settings
import android.view.Choreographer
import android.view.MotionEvent
import android.view.View
import android.view.ViewGroup
import kotlin.math.roundToInt

internal const val TRACK_INSET_DP = 4f
internal const val BORDER_WIDTH_DP = 1f

private const val ITEM_HEIGHT_DP = 56f
private const val PILL_OVERHANG_DP = 8f
private const val NANOS_PER_SECOND = 1_000_000_000.0
private const val NOMINAL_FRAME_SECONDS = 1.0 / 60.0
private const val GLOW_RADIUS_DP = 300f
private const val ACTIVE_PRESSED_RASTER_SCALE = 1.35f
private const val INACTIVE_PRESSED_RASTER_SCALE = 1.12f
private const val PRESSED_RASTER_THRESHOLD = 1.004

internal class JellyTabBarView(context: Context) :
  ViewGroup(context),
  Choreographer.FrameCallback {
  var onTabPress: ((index: Int) -> Unit)? = null

  private val density = resources.displayMetrics.density
  private val motion = JellyTabBarMotion(
    density = density,
    reducedMotion = Settings.Global.getFloat(context.contentResolver, Settings.Global.TRANSITION_ANIMATION_SCALE, 1f) == 0f,
  )

  private val glowRadius = GLOW_RADIUS_DP * density
  private val surface = JellyTrackSurfaceView(context)
  private val glowClip = JellyLayerView(context).apply { clipToPill() }
  private val glow = JellyGlowView(context, glowRadius)
  private val inactiveRow = JellyLayerView(context)
  private val pill = JellyLayerView(context).apply { clipToPill() }
  private val activeRow = JellyLayerView(context)

  private val inactiveFaces = ArrayList<JellyTabFaceView>()
  private val activeFaces = ArrayList<JellyTabFaceView>()
  private val icons = HashMap<String, Bitmap>()
  private var tabs = emptyList<JellyTabItem>()
  private var areFacesStale = false

  private var activeContentColor = Color.BLACK
  private var inactiveContentColor = Color.BLACK

  private var laidOutLeft = Int.MIN_VALUE
  private var laidOutTop = Int.MIN_VALUE
  private var selectedIndex = -1

  private var isTracking = false
  private var isPanActive = false
  private var panStartRawX = 0f
  private var panStartRawY = 0f

  private var isFrameScheduled = false
  private var lastFrameNanos = 0L

  init {
    clipChildren = false
    clipToPadding = false
    importantForAccessibility = IMPORTANT_FOR_ACCESSIBILITY_NO
    addView(surface)
    glowClip.addView(glow)
    addView(glowClip)
    addView(inactiveRow)
    pill.addView(activeRow)
    addView(pill)
  }

  fun setTabs(next: List<JellyTabItem>) {
    if (next == tabs) return
    tabs = next
    areFacesStale = true
  }

  fun commitTabs() {
    if (!areFacesStale) return
    areFacesStale = false
    inactiveRow.removeAllViews()
    activeRow.removeAllViews()
    inactiveFaces.clear()
    activeFaces.clear()
    tabs.forEachIndexed { index, tab ->
      val inactiveFace = addFace(inactiveRow, tab, isActive = false, color = inactiveContentColor)
      inactiveFace.showToScreenReader(tab.label) { onTabPress?.invoke(index) }
      inactiveFaces.add(inactiveFace)
      activeFaces.add(addFace(activeRow, tab, isActive = true, color = activeContentColor))
    }
    markSelectedFace()
    layoutContent()
  }

  fun setSelectedIndex(index: Int) {
    val isFirstSelection = selectedIndex < 0
    selectedIndex = index
    markSelectedFace()
    if (isFirstSelection) {
      motion.snapToIndex(index)
      applyPill()
    } else {
      motion.selectIndex(index)
      scheduleFrame()
    }
  }

  fun setSurfaceColor(color: Int) = surface.setSurfaceColor(color)

  fun setOutlineColor(color: Int) = surface.setOutlineColor(color)

  fun setAccentColor(color: Int) {
    pill.setBackgroundColor(color)
    glow.setGlowColor(color)
  }

  fun setActiveContentColor(color: Int) {
    activeContentColor = color
    activeFaces.forEach { it.setContentColor(color) }
  }

  fun setInactiveContentColor(color: Int) {
    inactiveContentColor = color
    inactiveFaces.forEach { it.setContentColor(color) }
  }

  override fun onMeasure(widthMeasureSpec: Int, heightMeasureSpec: Int) {
    setMeasuredDimension(MeasureSpec.getSize(widthMeasureSpec), MeasureSpec.getSize(heightMeasureSpec))
  }

  override fun onLayout(changed: Boolean, left: Int, top: Int, right: Int, bottom: Int) {
    val moved = absoluteLeftInRoot() != laidOutLeft || absoluteTopInRoot() != laidOutTop
    if (changed || moved) layoutContent()
  }

  override fun dispatchTouchEvent(event: MotionEvent) = isEnabled && super.dispatchTouchEvent(event)

  override fun onInterceptTouchEvent(event: MotionEvent) = true

  @SuppressLint("ClickableViewAccessibility")
  override fun onTouchEvent(event: MotionEvent): Boolean {
    when (event.actionMasked) {
      MotionEvent.ACTION_DOWN -> beginTouch(event)
      MotionEvent.ACTION_MOVE -> if (isTracking) {
        if (!isPanActive) {
          isPanActive = true
          panStartRawX = event.rawX
          panStartRawY = event.rawY
        }
        motion.drag((event.rawX - panStartRawX).toDouble(), (event.rawY - panStartRawY).toDouble(), event.rawX.toDouble())
        applyInteraction()
        if (motion.isActive) scheduleFrame()
      }
      MotionEvent.ACTION_POINTER_DOWN, MotionEvent.ACTION_UP, MotionEvent.ACTION_CANCEL -> finishTouch()
    }
    return true
  }

  override fun onAttachedToWindow() {
    super.onAttachedToWindow()
    if (motion.isActive) scheduleFrame()
  }

  override fun onDetachedFromWindow() {
    super.onDetachedFromWindow()
    cancelFrame()
  }

  override fun doFrame(frameTimeNanos: Long) {
    isFrameScheduled = false
    val previousFrameNanos = lastFrameNanos
    lastFrameNanos = frameTimeNanos
    val deltaSeconds = if (previousFrameNanos == 0L) NOMINAL_FRAME_SECONDS else (frameTimeNanos - previousFrameNanos) / NANOS_PER_SECOND
    motion.step(deltaSeconds)
    applyInteraction()
    if (motion.isActive) {
      scheduleFrame()
    } else {
      lastFrameNanos = 0L
    }
  }

  private fun beginTouch(event: MotionEvent) {
    isTracking = true
    isPanActive = false
    parent?.requestDisallowInterceptTouchEvent(true)
    motion.begin(event.x.toDouble(), event.y.toDouble(), event.rawX.toDouble())
    applyInteraction()
    scheduleFrame()
  }

  private fun finishTouch() {
    if (!isTracking) return
    isTracking = false
    parent?.requestDisallowInterceptTouchEvent(false)
    val nextIndex = motion.finish()
    scheduleFrame()
    if (inactiveFaces.isNotEmpty()) onTabPress?.invoke(nextIndex)
  }

  private fun markSelectedFace() {
    inactiveFaces.forEachIndexed { index, face -> face.isSelected = index == selectedIndex }
  }

  private fun scheduleFrame() {
    if (isFrameScheduled) return
    isFrameScheduled = true
    Choreographer.getInstance().postFrameCallback(this)
  }

  private fun cancelFrame() {
    if (isFrameScheduled) {
      Choreographer.getInstance().removeFrameCallback(this)
    }
    isFrameScheduled = false
    lastFrameNanos = 0L
  }

  private fun addFace(row: JellyLayerView, tab: JellyTabItem, isActive: Boolean, color: Int): JellyTabFaceView {
    val pressedRasterScale = if (isActive) ACTIVE_PRESSED_RASTER_SCALE else INACTIVE_PRESSED_RASTER_SCALE
    val face = JellyTabFaceView(context, isActive, pressedRasterScale)
    face.setContent(tab.label, if (isActive) tab.activePath else tab.inactivePath)
    face.setContentColor(color)
    row.addView(face)
    return face
  }

  private fun layoutContent() {
    if (width == 0 || height == 0) return
    laidOutLeft = absoluteLeftInRoot()
    laidOutTop = absoluteTopInRoot()

    surface.layout(0, 0, width, height)
    glowClip.layout(0, 0, width, height)
    val glowSize = (glowRadius * 2f).roundToInt()
    glow.layout(0, 0, glowSize, glowSize)
    inactiveRow.layout(0, 0, width, height)

    val tabCount = inactiveFaces.size
    val overhang = PILL_OVERHANG_DP * density
    motion.setTrack(width.toDouble(), height.toDouble(), tabCount, overhang.toDouble())

    val inset = TRACK_INSET_DP * density
    val insetPx = inset.roundToInt()
    val itemHeight = ITEM_HEIGHT_DP * density

    val unroundedLeft = (absoluteLeftInRoot() / density).roundToInt() * density
    val unroundedWidth = (width / density).roundToInt() * density
    val tabPitch = if (tabCount == 0) 0f else (unroundedWidth - inset * 2f - overhang) / tabCount
    val slotWidth = tabPitch + overhang

    val pillWidth = roundedSpan(unroundedLeft + inset, slotWidth)
    val pillHeight = roundedSpan(absoluteTopInRoot() + inset, itemHeight)
    pill.layout(insetPx, insetPx, insetPx + pillWidth, insetPx + pillHeight)
    activeRow.layout(-insetPx, -insetPx, width - insetPx, height - insetPx)
    activeRow.pivotX = insetPx + pillWidth / 2f
    activeRow.pivotY = insetPx + pillHeight / 2f

    for (index in 0 until tabCount) {
      val tabOffset = inset + tabPitch * index
      val box = TabBox(unroundedLeft + tabOffset, absoluteTopInRoot() + inset, slotWidth, itemHeight)
      inactiveFaces[index].place(tabOffset.roundToInt(), insetPx, box, ::tabIcon)
      activeFaces[index].place(tabOffset.roundToInt(), insetPx, box, ::tabIcon)
    }

    applyInteraction()
  }

  private fun tabIcon(path: String, iconWidth: Int, iconHeight: Int) =
    icons.getOrPut("$path|$iconWidth|$iconHeight") { rasterizeTabIcon(path, iconWidth, iconHeight) }

  private fun absoluteLeftInRoot(): Int {
    var total = left
    var ancestor = parent as? View
    while (ancestor != null) {
      total += ancestor.left
      ancestor = ancestor.parent as? View
    }
    return total
  }

  private fun absoluteTopInRoot(): Int {
    var total = top
    var ancestor = parent as? View
    while (ancestor != null) {
      total += ancestor.top
      ancestor = ancestor.parent as? View
    }
    return total
  }

  private fun applyInteraction() {
    val pressedScale = motion.pressedScale
    val distortionScaleX = motion.distortionScaleX
    val originOffset = motion.pointerOriginX - width / 2.0
    scaleX = (pressedScale * distortionScaleX).toFloat()
    scaleY = pressedScale.toFloat()
    translationX = (pressedScale * (originOffset + distortionScaleX * (motion.panelTranslateX - originOffset))).toFloat()
    translationY = (pressedScale * motion.translateY).toFloat()

    val tabScale = motion.activeTabScale
    val isBarEnlarged = pressedScale > PRESSED_RASTER_THRESHOLD
    val isActiveTabEnlarged = pressedScale * tabScale > PRESSED_RASTER_THRESHOLD
    for (index in activeFaces.indices) {
      val face = activeFaces[index]
      face.scaleX = tabScale.toFloat()
      face.scaleY = tabScale.toFloat()
      face.setPressedRaster(isActiveTabEnlarged)
    }
    for (index in inactiveFaces.indices) {
      inactiveFaces[index].setPressedRaster(isBarEnlarged)
    }

    applyPill()
    applyGlow()
  }

  private fun applyPill() {
    val offset = motion.pillOffsetX.toFloat()
    val pillScaleX = motion.pillScaleXValue.toFloat()
    val pillScaleY = motion.pillScaleYValue.toFloat()
    pill.translationX = offset
    pill.scaleX = pillScaleX
    pill.scaleY = pillScaleY
    activeRow.translationX = -offset / pillScaleX
    activeRow.scaleX = 1f / pillScaleX
    activeRow.scaleY = 1f / pillScaleY
  }

  private fun applyGlow() {
    val opacity = motion.glowOpacity.toFloat()
    glow.alpha = opacity
    if (opacity > 0f) {
      glow.translationX = motion.pointerOriginX.toFloat() - glowRadius
      glow.translationY = motion.pointerLocalY.toFloat() - glowRadius
    }
  }
}
