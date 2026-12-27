package com.margelo.nitro.app.controls

import android.content.Context
import android.graphics.Canvas
import android.graphics.Paint
import android.graphics.Path
import android.view.View
import com.margelo.nitro.renderer.ViewState

internal class ShapesView(context: Context) : View(context) {
  private val paint = Paint(Paint.ANTI_ALIAS_FLAG)
  private val paths = ArrayList<Path>()
  private var colors = IntArray(0)

  var unitsWide = 1f
    set(value) {
      field = value
      invalidate()
    }

  fun show(fills: Array<ShapeFill>) {
    colors = IntArray(fills.size) { ViewState.colorToArgb(fills[it].color) }
    while (paths.size < fills.size) paths += Path()
    fills.forEachIndexed { index, fill -> trace(paths[index], fill.points) }
    invalidate()
  }

  private fun trace(path: Path, points: DoubleArray) {
    path.rewind()
    for (index in points.indices step 2) {
      val x = points[index].toFloat()
      val y = points[index + 1].toFloat()
      if (index == 0) path.moveTo(x, y) else path.lineTo(x, y)
    }
    path.close()
  }

  override fun onDraw(canvas: Canvas) {
    val scale = width / unitsWide
    canvas.translate(width / 2f, height / 2f)
    canvas.scale(scale, scale)
    colors.forEachIndexed { index, color ->
      paint.color = color
      canvas.drawPath(paths[index], paint)
    }
  }
}
