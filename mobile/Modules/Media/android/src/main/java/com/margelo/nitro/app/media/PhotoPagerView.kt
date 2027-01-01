package com.margelo.nitro.app.media

import android.animation.Animator
import android.animation.AnimatorListenerAdapter
import android.animation.ValueAnimator
import android.annotation.SuppressLint
import android.content.Context
import android.graphics.Canvas
import android.graphics.Rect
import android.graphics.RectF
import android.view.KeyEvent
import android.view.MotionEvent
import android.view.VelocityTracker
import android.view.View
import android.view.ViewConfiguration
import android.view.ViewGroup
import android.view.animation.PathInterpolator
import androidx.core.view.ViewCompat
import com.margelo.nitro.renderer.Frame
import com.margelo.nitro.renderer.NitroViewGroup
import com.margelo.nitro.renderer.ViewState
import kotlin.math.abs
import kotlin.math.roundToInt

private const val FLIGHT_DURATION = 300L
private const val CHROME_DURATION = 200L
private const val CHROME_START = 0.7f
private const val CHROME_DRAG = 0.1f
private const val CLOSING_SHARE = 0.12f
private const val CLOSING_VELOCITY = 900f
private const val DRAG_SHRINK = 0.35f

private val FLYING = PathInterpolator(0.2f, 0f, 0f, 1f)

internal class PhotoPagerView(context: Context) : NitroViewGroup(context) {
  var onClosed: () -> Unit = {}
  var topInset = 0f
  var bottomInset = 0f

  var deck: HybridPhotoDeck? = null
    set(value) {
      field = value
      value?.pager = this
      pages.deck = value
    }

  var framing = PhotoFraming()
    private set
  var isFramed = true
    private set

  val pages = PhotoPages(context)

  private val density = resources.displayMetrics.density
  private val slop = ViewConfiguration.get(context).scaledTouchSlop
  private val pagesState = ViewState(pages)
  private val covered = mutableListOf<View>()
  private var stage = StagePose.open.copy(opacity = 0f, backdrop = 0f, openness = 0f)
  private var flight: ValueAnimator? = null
  private var hasOpened = false
  private var isClosing = false
  private var chromeShown = 1f
  private var stillness = 1f
  private var chromeFade: ValueAnimator? = null
  private var startX = 0f
  private var startY = 0f
  private var dragX = 0f
  private var dragY = 0f
  private var isDragging = false
  private var velocity: VelocityTracker? = null

  init {
    setWillNotDraw(false)
    pages.tag = pagesState
    addView(pages)
    ViewCompat.addOnUnhandledKeyEventListener(this) { _, event ->
      if (event.action == KeyEvent.ACTION_DOWN && event.keyCode == KeyEvent.KEYCODE_VOLUME_UP) deck?.unmute()
      false
    }
  }

  override fun onSizeChanged(width: Int, height: Int, oldWidth: Int, oldHeight: Int) {
    super.onSizeChanged(width, height, oldWidth, oldHeight)
    pagesState.layoutFrame = Frame(0.0, 0.0, width / density.toDouble(), height / density.toDouble())
    updateFraming(isAnimated = false)
  }

  override fun onLayout(changed: Boolean, l: Int, t: Int, r: Int, b: Int) {
    super.onLayout(changed, l, t, r, b)
    if (width == 0 || height == 0) return
    pages.measure(
      MeasureSpec.makeMeasureSpec(width, MeasureSpec.EXACTLY),
      MeasureSpec.makeMeasureSpec(height, MeasureSpec.EXACTLY),
    )
    pages.layout(0, 0, width, height)
    updateChrome()
    if (hasOpened || deck == null) return
    hasOpened = true
    open()
  }

  fun updateFraming(isAnimated: Boolean) {
    if (width == 0) return
    framing = PhotoFraming(width.toFloat(), height.toFloat(), topInset * density, bottomInset * density, density)
    pages.eachPage { it.image.setFraming(framing, isFramed, isAnimated) }
  }

  fun toggleChrome() = showChrome(!isFramed)

  fun showChrome(isShown: Boolean) {
    if (isFramed == isShown) return
    isFramed = isShown
    updateFraming(isAnimated = true)
    chromeFade?.cancel()
    chromeFade = ValueAnimator.ofFloat(chromeShown, if (isShown) 1f else 0f).apply {
      duration = CHROME_DURATION
      addUpdateListener {
        chromeShown = it.animatedValue as Float
        updateChrome()
      }
      start()
    }
  }

  private fun updateChrome() {
    val openness = ((stage.openness - CHROME_START) / (1 - CHROME_START)).coerceIn(0f, 1f)
    val opacity = openness * stillness * chromeShown
    for (index in 1 until childCount) {
      val child = getChildAt(index)
      child.alpha = opacity
      child.visibility = if (opacity > 0f) VISIBLE else INVISIBLE
    }
  }

  private fun apply(next: StagePose) {
    stage = next
    pages.pivotX = 0f
    pages.pivotY = 0f
    pages.scaleX = next.scale
    pages.scaleY = next.scale
    pages.translationX = next.x
    pages.translationY = next.y
    pages.alpha = next.opacity
    pages.clipBounds = next.clip?.let {
      Rect(it.left.roundToInt(), it.top.roundToInt(), it.right.roundToInt(), it.bottom.roundToInt())
    }
    updateChrome()
    invalidate()
  }

  private fun flyTo(end: StagePose, content: RectF, onEnd: () -> Unit) {
    flight?.cancel()
    val start = stage
    flight = ValueAnimator.ofFloat(0f, 1f).apply {
      duration = FLIGHT_DURATION
      interpolator = FLYING
      addUpdateListener { apply(start.toward(end, it.animatedValue as Float, content)) }
      addListener(object : AnimatorListenerAdapter() {
        private var isCanceled = false

        override fun onAnimationCancel(animation: Animator) {
          isCanceled = true
        }

        override fun onAnimationEnd(animation: Animator) {
          if (!isCanceled) onEnd()
        }
      })
      start()
    }
  }

  private fun getContent(): RectF = pages.currentPage?.image?.content?.takeIf { it.width() > 1 } ?: RectF(0f, 0f, width.toFloat(), height.toFloat())

  private fun findCell(): ThumbView? {
    val page = pages.currentPage ?: return null
    val file = page.file ?: return null
    if (file.kind == MediaKind.FILE || page.image.isTurned) return null
    return ThumbCells.findShown(checkNotNull(deck).group, file.name)
  }

  private fun getCellRect(cell: ThumbView): RectF {
    val own = ThumbCells.getWindowRect(this)
    return ThumbCells.getWindowRect(cell).apply { offset(-own.left, -own.top) }
  }

  private fun open() {
    val cell = findCell()
    val content = getContent()
    ThumbCells.flying = cell
    apply(if (cell == null) StagePose.faded(StagePose.open) else StagePose.inside(getCellRect(cell), content))
    flyTo(StagePose.open, content) {
      ThumbCells.flying = null
      apply(StagePose.open)
      coverSiblings(true)
      deck?.changeOpen(true)
    }
  }

  fun close() {
    if (isClosing) return
    isClosing = true
    coverSiblings(false)
    deck?.changeOpen(false)
    val cell = findCell()
    val content = getContent()
    ThumbCells.flying = cell
    flyTo(if (cell == null) StagePose.faded(stage) else StagePose.inside(getCellRect(cell), content), content) {
      ThumbCells.flying = null
      onClosed()
    }
  }

  private fun coverSiblings(isCovered: Boolean) {
    if (!isCovered) {
      covered.forEach { it.visibility = VISIBLE }
      covered.clear()
      return
    }
    val group = parent as? ViewGroup ?: return
    for (index in 0 until group.indexOfChild(this)) {
      val sibling = group.getChildAt(index)
      if (sibling.visibility != VISIBLE) continue
      sibling.visibility = INVISIBLE
      covered += sibling
    }
  }

  override fun onDetachedFromWindow() {
    super.onDetachedFromWindow()
    flight?.cancel()
    chromeFade?.cancel()
    ThumbCells.flying = null
    deck?.release()
  }

  override fun onWindowVisibilityChanged(visibility: Int) {
    super.onWindowVisibilityChanged(visibility)
    deck?.changeVisible(visibility == View.VISIBLE)
  }

  override fun onDraw(canvas: Canvas) {
    val opacity = (stage.backdrop * 255).roundToInt()
    if (opacity > 0) canvas.drawColor((opacity shl 24) or (MediaColors.BASE_DARK and 0xFFFFFF))
  }

  override fun onInterceptTouchEvent(event: MotionEvent): Boolean {
    when (event.actionMasked) {
      MotionEvent.ACTION_DOWN -> {
        startX = event.x
        startY = event.y
        velocity?.recycle()
        velocity = VelocityTracker.obtain()
      }
      MotionEvent.ACTION_MOVE -> if (isPullingAway(event)) startDrag(event)
    }
    velocity?.addMovement(event)
    return isDragging
  }

  private fun isPullingAway(event: MotionEvent): Boolean {
    val deltaY = abs(event.y - startY)
    val isVertical = deltaY > slop && deltaY > abs(event.x - startX) * 1.5f
    val isReady = !isClosing && event.pointerCount == 1 && pages.isResting
    return isVertical && isReady && pages.currentPage?.image?.isTouched != true
  }

  private fun startDrag(event: MotionEvent) {
    flight?.cancel()
    isDragging = true
    dragX = event.x
    dragY = event.y
    coverSiblings(false)
  }

  @SuppressLint("ClickableViewAccessibility")
  override fun onTouchEvent(event: MotionEvent): Boolean {
    if (!isDragging) return true
    velocity?.addMovement(event)
    when (event.actionMasked) {
      MotionEvent.ACTION_MOVE -> drag(event.x - dragX, event.y - dragY)
      MotionEvent.ACTION_UP -> finishDrag(event.y - dragY)
      MotionEvent.ACTION_CANCEL -> finishDrag(0f)
    }
    return true
  }

  private fun drag(deltaX: Float, deltaY: Float) {
    val progress = (abs(deltaY) / height).coerceAtMost(1f)
    val scale = 1 - progress * DRAG_SHRINK
    stillness = (1 - progress / CHROME_DRAG).coerceIn(0f, 1f)
    val content = getContent()
    apply(
      StagePose(
        x = deltaX + dragX * (1 - scale),
        y = deltaY + dragY * (1 - scale),
        scale = scale,
        backdrop = 1 - progress,
        clip = RectF(0f, content.top, width.toFloat(), content.bottom),
      ),
    )
  }

  private fun finishDrag(deltaY: Float) {
    isDragging = false
    val speed = velocity?.run {
      computeCurrentVelocity(1000)
      yVelocity / density
    } ?: 0f
    val isLeaving = abs(deltaY) > height * CLOSING_SHARE || abs(speed) > CLOSING_VELOCITY && speed * deltaY > 0
    if (isLeaving) return close()
    ValueAnimator.ofFloat(stillness, 1f).apply {
      duration = CHROME_DURATION
      addUpdateListener { stillness = it.animatedValue as Float }
      start()
    }
    flyTo(StagePose.open, getContent()) {
      stillness = 1f
      apply(StagePose.open)
      coverSiblings(true)
    }
  }
}
