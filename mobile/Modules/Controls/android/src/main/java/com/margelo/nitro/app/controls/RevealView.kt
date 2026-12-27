package com.margelo.nitro.app.controls

import android.content.Context
import android.view.ViewAnimationUtils
import android.view.animation.PathInterpolator
import com.margelo.nitro.renderer.NitroViewGroup
import kotlin.math.hypot
import kotlin.math.max

private const val DURATION = 600L

internal class RevealView(context: Context) : NitroViewGroup(context) {
  var isRevealed = false
  var originX = 0f
  var originY = 0f

  private var wasRevealed = false

  init {
    alpha = 0f
  }

  fun reveal() {
    if (!isRevealed || wasRevealed || !isAttachedToWindow || width == 0) return
    wasRevealed = true

    val density = resources.displayMetrics.density
    val x = originX * density
    val y = originY * density
    val fullRadius = hypot(max(x, width - x), max(y, height - y))

    alpha = 1f
    ViewAnimationUtils.createCircularReveal(this, x.toInt(), y.toInt(), 0f, fullRadius).apply {
      duration = DURATION
      interpolator = PathInterpolator(0.4f, 0f, 0.2f, 1f)
      start()
    }
  }

  override fun onSizeChanged(width: Int, height: Int, oldWidth: Int, oldHeight: Int) {
    super.onSizeChanged(width, height, oldWidth, oldHeight)
    post(::reveal)
  }
}
