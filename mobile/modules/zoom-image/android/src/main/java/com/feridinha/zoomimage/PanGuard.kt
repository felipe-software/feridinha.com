package com.feridinha.zoomimage

import android.view.MotionEvent
import android.view.ViewConfiguration
import android.view.ViewGroup
import androidx.compose.ui.geometry.Size
import kotlin.math.abs
import me.saket.telephoto.zoomable.ZoomableState

class PanGuard(private val view: ViewGroup, private val turn: PhotoTurn) {
  var zoom: ZoomableState? = null
  var hasMoved = false
    private set

  private val slop = ViewConfiguration.get(view.context).scaledTouchSlop
  private var startX = 0f
  private var startY = 0f
  private var isDecided = false

  fun track(event: MotionEvent) {
    when (event.actionMasked) {
      MotionEvent.ACTION_DOWN -> {
        startX = event.x
        startY = event.y
        isDecided = false
        hasMoved = false
        keepGesture(zoom?.isZoomed == true)
      }
      MotionEvent.ACTION_POINTER_DOWN -> {
        isDecided = true
        keepGesture(true)
      }
      MotionEvent.ACTION_MOVE -> decide(event.x - startX, event.y - startY)
    }
  }

  private fun decide(deltaX: Float, deltaY: Float) {
    val distance = maxOf(abs(deltaX), abs(deltaY))
    if (distance > slop) hasMoved = true
    if (isDecided || distance < slop / 2) return
    isDecided = true
    val isLeavingPhoto = abs(deltaX) > abs(deltaY) && !canPan(deltaX)
    if (isLeavingPhoto) keepGesture(false)
  }

  private fun canPan(deltaX: Float): Boolean {
    val content = zoom?.contentRect ?: return false
    val bounds = turn.toView(content, Size(view.width.toFloat(), view.height.toFloat()))
    return if (deltaX > 0) bounds.left < -1 else bounds.right > view.width + 1
  }

  private fun keepGesture(isKept: Boolean) = view.parent.requestDisallowInterceptTouchEvent(isKept)
}
