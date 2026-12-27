package com.margelo.nitro.app.media

import android.graphics.RectF
import kotlin.math.max

internal data class StagePose(
  val x: Float = 0f,
  val y: Float = 0f,
  val scale: Float = 1f,
  val opacity: Float = 1f,
  val backdrop: Float = 1f,
  val openness: Float = 1f,
  val clip: RectF? = null,
) {
  fun toward(end: StagePose, progress: Float, content: RectF) = StagePose(
    x = mix(x, end.x, progress),
    y = mix(y, end.y, progress),
    scale = mix(scale, end.scale, progress),
    opacity = mix(opacity, end.opacity, progress),
    backdrop = mix(backdrop, end.backdrop, progress),
    openness = mix(openness, end.openness, progress),
    clip = mixClips(clip ?: content, end.clip ?: content, progress).takeIf { clip != null || end.clip != null },
  )

  private fun mixClips(from: RectF, to: RectF, progress: Float) = RectF(
    mix(from.left, to.left, progress),
    mix(from.top, to.top, progress),
    mix(from.right, to.right, progress),
    mix(from.bottom, to.bottom, progress),
  )

  companion object {
    val open = StagePose()

    fun faded(from: StagePose) = from.copy(opacity = 0f, backdrop = 0f, openness = 0f)

    fun inside(cell: RectF, content: RectF): StagePose {
      val scale = max(cell.width() / content.width(), cell.height() / content.height())
      val halfWidth = cell.width() / scale / 2
      val halfHeight = cell.height() / scale / 2
      val clip = RectF(
        content.centerX() - halfWidth,
        content.centerY() - halfHeight,
        content.centerX() + halfWidth,
        content.centerY() + halfHeight,
      )
      return StagePose(
        x = cell.left - clip.left * scale,
        y = cell.top - clip.top * scale,
        scale = scale,
        backdrop = 0f,
        openness = 0f,
        clip = clip,
      )
    }
  }
}
