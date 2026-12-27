package com.margelo.nitro.app.media

import android.graphics.RectF
import kotlin.math.abs
import kotlin.math.cos
import kotlin.math.sin

internal data class PhotoPose(val x: Float, val y: Float, val width: Float, val degrees: Float) {
  fun movedBy(deltaX: Float, deltaY: Float) = copy(x = x + deltaX, y = y + deltaY)

  fun scaledBy(factor: Float, focusX: Float, focusY: Float) =
    copy(x = focusX + (x - focusX) * factor, y = focusY + (y - focusY) * factor, width = width * factor)

  fun rotatedBy(delta: Float, focusX: Float, focusY: Float): PhotoPose {
    val radians = Math.toRadians(delta.toDouble())
    val cosine = cos(radians).toFloat()
    val sine = sin(radians).toFloat()
    val offsetX = x - focusX
    val offsetY = y - focusY
    return copy(
      x = focusX + offsetX * cosine - offsetY * sine,
      y = focusY + offsetX * sine + offsetY * cosine,
      degrees = degrees + delta,
    )
  }

  fun toward(end: PhotoPose, progress: Float) = PhotoPose(
    mix(x, end.x, progress),
    mix(y, end.y, progress),
    mix(width, end.width, progress),
    mix(degrees, end.degrees, progress),
  )

  fun getBounds(ratio: Float): RectF {
    val radians = Math.toRadians(degrees.toDouble())
    val cosine = abs(cos(radians)).toFloat()
    val sine = abs(sin(radians)).toFloat()
    val height = width / ratio
    val halfWidth = (width * cosine + height * sine) / 2
    val halfHeight = (width * sine + height * cosine) / 2
    return RectF(x - halfWidth, y - halfHeight, x + halfWidth, y + halfHeight)
  }
}

internal fun mix(from: Float, to: Float, amount: Float) = from + (to - from) * amount
