package com.margelo.nitro.app.controls

import android.graphics.Paint.FontMetricsInt
import android.text.style.LineHeightSpan
import kotlin.math.ceil
import kotlin.math.floor

internal class CenteredLineHeight(private val height: Int) : LineHeightSpan {
  override fun chooseHeight(text: CharSequence, start: Int, end: Int, spanTop: Int, lineTop: Int, metrics: FontMetricsInt) {
    val leading = (height - (metrics.descent - metrics.ascent)) / 2f
    metrics.ascent -= ceil(leading).toInt()
    metrics.descent += floor(leading).toInt()
    metrics.top = metrics.ascent
    metrics.bottom = metrics.descent
  }
}
