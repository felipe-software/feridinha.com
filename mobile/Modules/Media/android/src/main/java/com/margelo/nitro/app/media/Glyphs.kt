package com.margelo.nitro.app.media

import android.graphics.Canvas
import android.graphics.Paint
import android.graphics.Path
import androidx.core.graphics.PathParser
import androidx.core.graphics.withTranslation

private const val VIEW_SIZE = 960f

internal enum class Glyphs(data: String) {
  PLAY("M320,760L320,200L760,480L320,760ZM400,480L400,480L400,480ZM400,614L610,480L400,346L400,614Z"),
  FILE("M240,880Q207,880 183.5,856.5Q160,833 160,800L160,160Q160,127 183.5,103.5Q207,80 240,80L560,80L800,320L800,800Q800,833 776.5,856.5Q753,880 720,880L240,880ZM520,360L520,160L240,160Q240,160 240,160Q240,160 240,160L240,800Q240,800 240,800Q240,800 240,800L720,800Q720,800 720,800Q720,800 720,800L720,360L520,360ZM240,160L240,160L240,360L240,360L240,160L240,360L240,360L240,800Q240,800 240,800Q240,800 240,800L240,800Q240,800 240,800Q240,800 240,800L240,160Q240,160 240,160Q240,160 240,160Z");

  private val path: Path by lazy { PathParser.createPathFromPathData(data).apply { fillType = Path.FillType.EVEN_ODD } }

  fun draw(canvas: Canvas, left: Float, top: Float, size: Float, paint: Paint) = canvas.withTranslation(left, top) {
    scale(size / VIEW_SIZE, size / VIEW_SIZE)
    drawPath(path, paint)
  }
}
