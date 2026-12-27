package com.margelo.nitro.app.media

import android.animation.ValueAnimator
import android.annotation.SuppressLint
import android.content.Context
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Paint
import android.graphics.RectF
import android.graphics.drawable.Animatable
import android.graphics.drawable.Drawable
import android.os.SystemClock
import android.view.GestureDetector
import android.view.MotionEvent
import android.view.View
import android.view.ViewConfiguration
import android.view.animation.PathInterpolator
import android.widget.OverScroller
import androidx.core.graphics.withSave
import com.bumptech.glide.request.target.CustomTarget
import com.bumptech.glide.request.transition.Transition
import kotlin.math.abs
import kotlin.math.max
import kotlin.math.pow
import kotlin.math.sign

private const val FADE = 120f
private const val MAX_ZOOM = 3f
private const val DOUBLE_TAP_ZOOM = 2.5f
private const val ZOOM_MARGIN = 1.01f
private const val PINCH_RESISTANCE = 0.6f
private const val SMALLEST_PINCH = 0.5f
private const val LARGEST_PINCH = 1.5f
private const val PAN_RESISTANCE = 0.35f
private const val TWIST_SLOP = 12f
private const val TURNING_ANGLE = 30f
private const val QUARTER = 90f
private const val SETTLE_DURATION = 220L
private const val FRAME_DURATION = 250L

private val SETTLING = PathInterpolator(0.4f, 0f, 0.2f, 1f)
private val FRAMING = PathInterpolator(0f, 0f, 0.58f, 1f)

@SuppressLint("ViewConstructor")
internal class PhotoImageView(context: Context, private val page: PhotoPageView) : View(context) {
  private val loader = ThumbLoader(::showPreview, { _ -> showPreview(null, true) })
  private val paint = Paint(Paint.FILTER_BITMAP_FLAG)
  private val slop = ViewConfiguration.get(context).scaledTouchSlop
  private val scroller = OverScroller(context)
  private val taps = GestureDetector(context, Taps())

  private var file: MediaFile? = null
  private var preview: Bitmap? = null
  private var picture: Drawable? = null
  private var pictureShownAt = 0L
  private var target: CustomTarget<Drawable>? = null
  private var hasFullPicture = false

  private var framing = PhotoFraming()
  private var isFramed = true
  private var quarters = 0
  private var isTouching = false
  private var isDecided = false
  private var isTwisting = false
  private var pendingTwist = 0f
  private var startX = 0f
  private var startY = 0f
  private var last: TouchCenter? = null
  private var motion: ValueAnimator? = null

  var isZoomed = false
    private set

  var pose = PhotoPose(0f, 0f, 1f, 0f)
    private set(value) {
      field = value
      page.onPose()
      invalidate()
    }

  val isTouched get() = isZoomed || isTurned || last?.isPair == true
  val isTurned get() = quarters % 4 != 0
  val ratio get() = file?.let { MediaRatios.of(it.name) } ?: 1f
  val content: RectF get() = pose.getBounds(ratio)
  val fullPose get() = framing.rest(ratio, 0, kind, false)

  private val kind get() = file?.kind ?: MediaKind.IMAGE
  private val rest get() = framing.rest(ratio, quarters, kind, isFramed)
  private val full get() = framing.rest(ratio, quarters, kind, false)

  fun show(next: MediaFile) {
    clear()
    file = next
    if (next.kind == MediaKind.FILE) return
    loader.load(next)
    if (next.kind == MediaKind.IMAGE) loadPicture(isFull = false)
    pose = rest
  }

  fun clear() {
    motion?.cancel()
    scroller.forceFinished(true)
    file = null
    loader.clear()
    target?.let(Images.manager::clear)
    target = null
    preview = null
    showPicture(null)
    hasFullPicture = false
    isZoomed = false
    quarters = 0
  }

  fun resetPose() {
    motion?.cancel()
    scroller.forceFinished(true)
    isZoomed = false
    quarters = 0
    pose = rest
  }

  fun setFraming(next: PhotoFraming, framed: Boolean, isAnimated: Boolean) {
    if (framing == next && isFramed == framed) return
    framing = next
    isFramed = framed
    if (isTouching || isZoomed) return
    if (isAnimated) moveTo(rest, FRAME_DURATION, FRAMING) else pose = rest
  }

  fun updateRatio() {
    if (!isTouching && !isZoomed && motion?.isRunning != true) pose = rest
  }

  private fun loadPicture(isFull: Boolean) {
    val source = file ?: return
    val screen = resources.displayMetrics
    val previous = target
    val next = object : CustomTarget<Drawable>() {
      override fun onResourceReady(resource: Drawable, transition: Transition<in Drawable>?) {
        MediaRatios.keep(source.name, resource.intrinsicWidth, resource.intrinsicHeight)
        showPicture(resource)
        if (isFull) previous?.let(Images.manager::clear)
        updateRatio()
      }

      override fun onLoadCleared(placeholder: Drawable?) {
        if (target === this) showPicture(null)
      }

      override fun onLoadFailed(errorDrawable: Drawable?) {
        if (!isFull && preview == null) page.showFile()
      }
    }
    target = next
    val request = if (isFull) Images.fullPicture(source.uri) else Images.picture(source.uri, screen.widthPixels, screen.heightPixels)
    request.into(next)
  }

  private fun showPreview(bitmap: Bitmap?, isInstant: Boolean) {
    preview = bitmap
    updateRatio()
    invalidate()
  }

  private fun showPicture(next: Drawable?) {
    val isFirst = picture == null
    picture?.callback = null
    (picture as? Animatable)?.stop()
    picture = next
    invalidate()
    if (next == null) return
    if (isFirst) pictureShownAt = SystemClock.uptimeMillis()
    next.callback = this
    next.setBounds(0, 0, next.intrinsicWidth, next.intrinsicHeight)
    (next as? Animatable)?.start()
  }

  override fun verifyDrawable(drawable: Drawable) = drawable === picture || super.verifyDrawable(drawable)

  override fun onDraw(canvas: Canvas) {
    val shown = picture
    val opacity = ((SystemClock.uptimeMillis() - pictureShownAt) / FADE).coerceAtMost(1f)
    canvas.translate(pose.x, pose.y)
    canvas.rotate(pose.degrees)
    if (shown == null || opacity < 1f) preview?.let { bitmap ->
      canvas.withSave {
        val scale = pose.width / bitmap.width
        scale(scale, scale)
        drawBitmap(bitmap, -bitmap.width / 2f, -bitmap.height / 2f, paint)
      }
    }
    if (shown == null) return
    val scale = pose.width / shown.intrinsicWidth
    canvas.scale(scale, scale)
    canvas.translate(-shown.intrinsicWidth / 2f, -shown.intrinsicHeight / 2f)
    shown.alpha = (opacity * 255).toInt()
    shown.draw(canvas)
    if (opacity < 1f) postInvalidateOnAnimation()
  }

  @SuppressLint("ClickableViewAccessibility")
  override fun onTouchEvent(event: MotionEvent): Boolean {
    taps.onTouchEvent(event)
    if (kind != MediaKind.IMAGE) return true
    when (event.actionMasked) {
      MotionEvent.ACTION_DOWN -> start(event)
      MotionEvent.ACTION_POINTER_DOWN -> {
        isDecided = true
        keepGesture(true)
        last = TouchCenter(event)
      }
      MotionEvent.ACTION_POINTER_UP -> last = TouchCenter(event)
      MotionEvent.ACTION_MOVE -> {
        decide(event.x - startX, event.y - startY)
        move(TouchCenter(event))
      }
      MotionEvent.ACTION_UP, MotionEvent.ACTION_CANCEL -> release()
    }
    return true
  }

  private fun start(event: MotionEvent) {
    motion?.cancel()
    scroller.forceFinished(true)
    isTouching = true
    isDecided = false
    isTwisting = false
    pendingTwist = 0f
    startX = event.x
    startY = event.y
    last = TouchCenter(event)
    keepGesture(isZoomed)
  }

  private fun decide(deltaX: Float, deltaY: Float) {
    if (isDecided || max(abs(deltaX), abs(deltaY)) < slop / 2) return
    isDecided = true
    if (abs(deltaX) > abs(deltaY) && !canPan(deltaX)) keepGesture(false)
  }

  private fun canPan(deltaX: Float) = if (deltaX > 0) content.left < -1 else content.right > width + 1

  private fun keepGesture(isKept: Boolean) = parent.requestDisallowInterceptTouchEvent(isKept)

  private fun move(next: TouchCenter) {
    val previous = last ?: return
    last = next
    if (previous.isPair != next.isPair) return
    if (next.isPair) pinch(previous, next)
    else if (isZoomed) pan(next.x - previous.x, next.y - previous.y)
  }

  private fun pan(deltaX: Float, deltaY: Float) {
    val moved = pose.movedBy(deltaX, deltaY)
    val inside = framing.keepInside(moved, ratio)
    pose = moved.copy(x = mix(inside.x, moved.x, PAN_RESISTANCE), y = mix(inside.y, moved.y, PAN_RESISTANCE))
  }

  private fun pinch(previous: TouchCenter, next: TouchCenter) {
    val fitted = full.width
    val factor = if (previous.span > 0) next.span / previous.span else 1f
    val eased = if (pose.width * factor < fitted) factor.pow(PINCH_RESISTANCE) else factor
    val width = (pose.width * eased).coerceIn(fitted * SMALLEST_PINCH, getMaxWidth() * LARGEST_PINCH)
    val moved = pose.movedBy(next.x - previous.x, next.y - previous.y).scaledBy(width / pose.width, next.x, next.y)
    val delta = getShortestTurn(next.angle - previous.angle)
    pendingTwist += delta
    if (abs(pendingTwist) > TWIST_SLOP) isTwisting = true
    pose = if (isTwisting) moved.rotatedBy(delta, next.x, next.y) else moved
    if (pose.width > rest.width * ZOOM_MARGIN) changeZoomed(true)
  }

  private fun release() {
    isTouching = false
    last = null
    val steps = if (isTwisting) getPendingQuarters(pose.degrees - quarters * QUARTER) else 0
    quarters += steps
    if (steps != 0 || pose.width <= full.width * ZOOM_MARGIN) changeZoomed(false)
    settle()
  }

  private fun settle() {
    if (!isZoomed) return moveTo(rest, SETTLE_DURATION, SETTLING)
    val excess = getMaxWidth() / pose.width
    val fitted = if (excess < 1) pose.scaledBy(excess, width / 2f, height / 2f) else pose
    moveTo(framing.keepInside(fitted.copy(degrees = quarters * QUARTER), ratio), SETTLE_DURATION, SETTLING)
  }

  private fun moveTo(end: PhotoPose, duration: Long, curve: PathInterpolator) {
    motion?.cancel()
    if (pose == end) return
    val start = pose
    motion = ValueAnimator.ofFloat(0f, 1f).apply {
      this.duration = duration
      interpolator = curve
      addUpdateListener { pose = start.toward(end, it.animatedValue as Float) }
      start()
    }
  }

  private fun changeZoomed(next: Boolean) {
    if (isZoomed == next) return
    isZoomed = next
    if (next && !hasFullPicture) {
      hasFullPicture = true
      loadPicture(isFull = true)
    }
    page.onZoomed(next)
  }

  private fun getMaxWidth() = max(full.width * MAX_ZOOM, picture?.intrinsicWidth?.toFloat() ?: 0f)

  private fun getPendingQuarters(twist: Float) =
    ((abs(twist) + QUARTER - TURNING_ANGLE) / QUARTER).toInt() * sign(twist).toInt()

  private fun getShortestTurn(degrees: Float) = (degrees + 540f).mod(360f) - 180f

  override fun computeScroll() {
    if (!scroller.computeScrollOffset()) return
    pose = pose.copy(x = scroller.currX.toFloat(), y = scroller.currY.toFloat())
    postInvalidateOnAnimation()
  }

  private inner class Taps : GestureDetector.SimpleOnGestureListener() {
    override fun onSingleTapConfirmed(event: MotionEvent): Boolean {
      page.onTap()
      return true
    }

    override fun onDoubleTap(event: MotionEvent): Boolean {
      if (kind != MediaKind.IMAGE) return false
      if (isZoomed) {
        changeZoomed(false)
        settle()
        return true
      }
      val factor = full.width * DOUBLE_TAP_ZOOM / pose.width
      val end = framing.keepInside(pose.scaledBy(factor, event.x, event.y), ratio)
      changeZoomed(true)
      moveTo(end, SETTLE_DURATION, SETTLING)
      return true
    }

    override fun onFling(first: MotionEvent?, second: MotionEvent, velocityX: Float, velocityY: Float): Boolean {
      if (!isZoomed || second.pointerCount > 1) return false
      val bounds = content
      val spaceX = max(0f, (bounds.width() - width) / 2).toInt()
      val spaceY = max(0f, (bounds.height() - height) / 2).toInt()
      if (framing.keepInside(pose, ratio) != pose) return false
      post {
        motion?.cancel()
        scroller.fling(
          pose.x.toInt(), pose.y.toInt(), velocityX.toInt(), velocityY.toInt(),
          width / 2 - spaceX, width / 2 + spaceX, height / 2 - spaceY, height / 2 + spaceY,
        )
        postInvalidateOnAnimation()
      }
      return true
    }
  }
}
