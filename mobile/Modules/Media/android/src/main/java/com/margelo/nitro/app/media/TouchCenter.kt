package com.margelo.nitro.app.media

import android.view.MotionEvent
import kotlin.math.atan2
import kotlin.math.hypot

internal class TouchCenter(event: MotionEvent) {
  private val lifted = if (event.actionMasked == MotionEvent.ACTION_POINTER_UP) event.actionIndex else -1
  private val pointers = (0 until event.pointerCount).filter { it != lifted }

  val isPair = pointers.size > 1
  val x = pointers.map(event::getX).average().toFloat()
  val y = pointers.map(event::getY).average().toFloat()
  val span: Float
  val angle: Float

  init {
    val deltaX = if (isPair) event.getX(pointers[1]) - event.getX(pointers[0]) else 0f
    val deltaY = if (isPair) event.getY(pointers[1]) - event.getY(pointers[0]) else 0f
    span = hypot(deltaX, deltaY)
    angle = Math.toDegrees(atan2(deltaY, deltaX).toDouble()).toFloat()
  }
}
