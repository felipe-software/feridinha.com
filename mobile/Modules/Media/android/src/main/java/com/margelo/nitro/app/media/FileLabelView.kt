package com.margelo.nitro.app.media

import android.content.Context
import android.graphics.Paint
import android.view.Gravity
import android.view.View
import android.widget.LinearLayout
import com.margelo.nitro.app.controls.StyledTextView
import com.margelo.nitro.app.controls.TextEllipsis
import com.margelo.nitro.app.controls.TextStyle
import com.margelo.nitro.renderer.LayoutNode
import kotlin.math.ceil

private const val GLYPH = 72
private const val GAP = 12
private const val SIDE = 32
private const val TEXT_SIZE = 16f
private const val MAX_SCALE = 1.3f

internal class FileLabelView(context: Context) : LinearLayout(context) {
  private val density = resources.displayMetrics.density
  private val paint = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = MediaColors.FOREGROUND }

  private val glyph = object : View(context) {
    override fun onDraw(canvas: android.graphics.Canvas) = Glyphs.FILE.draw(canvas, 0f, 0f, width.toFloat(), paint)
  }

  private val name = object : View(context) {
    val text = StyledTextView(context).apply { paint.color = MediaColors.FOREGROUND }

    override fun onMeasure(widthMeasureSpec: Int, heightMeasureSpec: Int) {
      val available = MeasureSpec.getSize(widthMeasureSpec)
      val size = text.measure.measure(available / density, LayoutNode.MEASURE_AT_MOST, 0f, LayoutNode.MEASURE_UNDEFINED)
      val height = ceil(Float.fromBits(size.toInt()) * density).toInt()
      setMeasuredDimension(available, height)
      text.layout(0, 0, available, height)
    }

    override fun onDraw(canvas: android.graphics.Canvas) = text.draw(canvas)
  }

  init {
    orientation = VERTICAL
    gravity = Gravity.CENTER
    val side = (SIDE * density).toInt()
    setPadding(side, 0, side, 0)
    val glyphSize = (GLYPH * density).toInt()
    addView(glyph, LayoutParams(glyphSize, glyphSize).apply { bottomMargin = (GAP * density).toInt() })
    addView(name, LayoutParams(LayoutParams.MATCH_PARENT, LayoutParams.WRAP_CONTENT))
  }

  fun show(fileName: String) {
    val style = TextStyle(
      text = fileName,
      weight = 700,
      fontSize = TEXT_SIZE,
      maxScale = MAX_SCALE,
      lines = 2,
      ellipsis = TextEllipsis.TAIL,
      isCentered = true,
    )
    name.text.show(style)
    name.requestLayout()
  }
}
