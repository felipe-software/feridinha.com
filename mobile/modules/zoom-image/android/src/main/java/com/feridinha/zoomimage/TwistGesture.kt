package com.feridinha.zoomimage

import android.view.MotionEvent
import android.view.View
import androidx.compose.ui.geometry.Offset
import kotlin.math.abs
import kotlin.math.atan2

private const val TWIST_SLOP = 12f
private const val FULL_TURN = 360f

class TwistGesture(private val view: View, private val turn: PhotoTurn) {
  var onStart: () -> Unit = {}
  var onRelease: () -> Unit = {}

  private var lastAngle: Float? = null
  private var pendingTwist = 0f
  private var isTwisting = false

  fun track(event: MotionEvent) {
    when (event.actionMasked) {
      MotionEvent.ACTION_DOWN -> {
        lastAngle = null
        pendingTwist = 0f
        isTwisting = false
      }
      MotionEvent.ACTION_POINTER_DOWN, MotionEvent.ACTION_POINTER_UP -> lastAngle = null
      MotionEvent.ACTION_MOVE -> if (event.pointerCount > 1) move(event)
      MotionEvent.ACTION_UP, MotionEvent.ACTION_CANCEL -> release()
    }
  }

  private fun move(event: MotionEvent) {
    val first = Offset(event.getX(0), event.getY(0))
    val second = Offset(event.getX(1), event.getY(1))
    val line = second - first
    val angle = Math.toDegrees(atan2(line.y, line.x).toDouble()).toFloat()
    val delta = lastAngle?.let { getShortestTurn(angle - it) } ?: 0f
    lastAngle = angle
    if (isTwisting) {
      val viewCenter = Offset(view.width / 2f, view.height / 2f)
      return turn.twistBy(delta, (first + second) / 2f - viewCenter)
    }
    pendingTwist += delta
    if (abs(pendingTwist) < TWIST_SLOP) return
    isTwisting = true
    onStart()
  }

  private fun release() {
    if (!isTwisting) return
    isTwisting = false
    onRelease()
  }

  private fun getShortestTurn(degrees: Float) = (degrees + FULL_TURN * 1.5f).mod(FULL_TURN) - FULL_TURN / 2
}
