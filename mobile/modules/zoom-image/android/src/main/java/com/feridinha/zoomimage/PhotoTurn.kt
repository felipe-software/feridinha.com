package com.feridinha.zoomimage

import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.animate
import androidx.compose.animation.core.tween
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.geometry.center
import androidx.compose.ui.geometry.lerp
import androidx.compose.ui.layout.layout
import androidx.compose.ui.unit.Constraints
import androidx.compose.ui.util.lerp
import kotlin.math.abs
import kotlin.math.cos
import kotlin.math.min
import kotlin.math.sign
import kotlin.math.sin

private const val QUARTER = 90f
private const val TURNING_ANGLE = 30f
private const val SETTLE_DURATION = 220

class PhotoTurn {
  var quarters by mutableIntStateOf(0)
    private set
  var twist by mutableFloatStateOf(0f)
    private set
  var shift by mutableStateOf(Offset.Zero)
    private set
  var scale by mutableFloatStateOf(1f)
    private set

  val isSideways get() = quarters % 2 != 0
  val degrees get() = quarters * QUARTER + twist

  val pendingQuarters: Int
    get() {
      val turned = ((abs(twist) + QUARTER - TURNING_ANGLE) / QUARTER).toInt()
      return turned * sign(twist).toInt()
    }

  fun twistBy(delta: Float, pivot: Offset) {
    shift = pivot + (shift - pivot).rotatedBy(delta)
    twist += delta
  }

  fun turnBy(steps: Int, content: Rect, view: Size) {
    val viewport = getViewport(view)
    val contentOffset = (content.center - viewport.center) * scale
    shift += contentOffset.rotatedBy(degrees)
    quarters += steps
    twist -= steps * QUARTER
    scale *= content.width / getFittedWidth(content.size, getViewport(view))
  }

  suspend fun settle() {
    val (startTwist, startShift, startScale) = Triple(twist, shift, scale)
    animate(0f, 1f, animationSpec = tween(SETTLE_DURATION, easing = FastOutSlowInEasing)) { progress, _ ->
      twist = lerp(startTwist, 0f, progress)
      shift = lerp(startShift, Offset.Zero, progress)
      scale = lerp(startScale, 1f, progress)
    }
  }

  fun reset() {
    quarters = 0
    twist = 0f
    shift = Offset.Zero
    scale = 1f
  }

  fun toView(content: Rect, view: Size): Rect {
    val viewportCenter = getViewport(view).center
    val first = (content.topLeft - viewportCenter).rotatedBy(degrees) + view.center
    val second = (content.bottomRight - viewportCenter).rotatedBy(degrees) + view.center
    return Rect(minOf(first.x, second.x), minOf(first.y, second.y), maxOf(first.x, second.x), maxOf(first.y, second.y))
  }

  private fun getViewport(view: Size) = if (isSideways) Size(view.height, view.width) else view

  private fun getFittedWidth(content: Size, viewport: Size) =
    min(viewport.width, viewport.height * content.width / content.height)
}

fun Modifier.turned(turn: PhotoTurn) = layout { measurable, constraints ->
  val width = constraints.maxWidth
  val height = constraints.maxHeight
  val turnedConstraints = if (turn.isSideways) Constraints.fixed(height, width) else Constraints.fixed(width, height)
  val content = measurable.measure(turnedConstraints)
  layout(width, height) {
    content.placeWithLayer((width - content.width) / 2, (height - content.height) / 2) {
      rotationZ = turn.degrees
      scaleX = turn.scale
      scaleY = turn.scale
      translationX = turn.shift.x
      translationY = turn.shift.y
    }
  }
}

private fun Offset.rotatedBy(degrees: Float): Offset {
  val radians = Math.toRadians(degrees.toDouble())
  val cosine = cos(radians).toFloat()
  val sine = sin(radians).toFloat()
  return Offset(x * cosine - y * sine, x * sine + y * cosine)
}
