package com.margelo.nitro.app.media

import kotlin.math.min

private const val HEADER = 56
private const val ACTIONS = 58
private const val STRIP = 46
private const val CONTROLS = 40
private const val GAP = 12
private const val QUARTER = 90f

internal data class PhotoFraming(
  val width: Float = 0f,
  val height: Float = 0f,
  private val topInset: Float = 0f,
  private val bottomInset: Float = 0f,
  private val density: Float = 1f,
) {
  fun rest(ratio: Float, quarters: Int, kind: MediaKind, isFramed: Boolean): PhotoPose {
    val isSideways = quarters % 2 != 0
    val turnedRatio = if (isSideways) 1 / ratio else ratio
    val controls = if (kind == MediaKind.VIDEO) CONTROLS else 0
    val top = if (isFramed) topInset + (HEADER + GAP) * density else 0f
    val bottom = if (isFramed) height - bottomInset - (ACTIONS + STRIP + GAP * 3 + controls) * density else height
    val shownWidth = min(width, (bottom - top) * turnedRatio)
    val shownHeight = shownWidth / turnedRatio
    val centeredTop = (height - shownHeight) / 2
    val shownTop = centeredTop.coerceIn(top, (bottom - shownHeight).coerceAtLeast(top))
    val imageWidth = if (isSideways) shownHeight else shownWidth
    return PhotoPose(width / 2, shownTop + shownHeight / 2, imageWidth, quarters * QUARTER)
  }

  fun keepInside(pose: PhotoPose, ratio: Float): PhotoPose {
    val bounds = pose.getBounds(ratio)
    return pose.movedBy(getCorrection(bounds.left, bounds.right, width), getCorrection(bounds.top, bounds.bottom, height))
  }

  private fun getCorrection(start: Float, end: Float, size: Float) = when {
    end - start <= size -> (size - end - start) / 2
    start > 0 -> -start
    end < size -> size - end
    else -> 0f
  }
}
