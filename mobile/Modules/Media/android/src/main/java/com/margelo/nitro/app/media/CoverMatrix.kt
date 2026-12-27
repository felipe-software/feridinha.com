package com.margelo.nitro.app.media

import android.graphics.Matrix
import kotlin.math.max

internal fun Matrix.cover(width: Int, height: Int, viewWidth: Int, viewHeight: Int) {
  val scale = max(viewWidth / width.toFloat(), viewHeight / height.toFloat())
  setScale(scale, scale)
  postTranslate((viewWidth - width * scale) / 2, (viewHeight - height * scale) / 2)
}
