package com.feridinha.sharesheet

import android.content.Context
import android.view.ViewAnimationUtils
import android.view.animation.PathInterpolator
import com.facebook.react.uimanager.PixelUtil.dpToPx
import expo.modules.kotlin.AppContext
import expo.modules.kotlin.views.ExpoView
import kotlin.math.hypot
import kotlin.math.max

private const val DURATION = 600L

class RevealView(context: Context, appContext: AppContext) : ExpoView(context, appContext) {
  var isRevealed = false
  var originX = 0f
  var originY = 0f

  private var wasRevealed = false

  init {
    alpha = 0f
  }

  fun update() {
    if (!isRevealed || wasRevealed || !isAttachedToWindow) return
    wasRevealed = true

    val x = originX.dpToPx()
    val y = originY.dpToPx()
    val fullRadius = hypot(max(x, width - x), max(y, height - y))

    alpha = 1f
    ViewAnimationUtils.createCircularReveal(this, x.toInt(), y.toInt(), 0f, fullRadius).apply {
      duration = DURATION
      interpolator = PathInterpolator(0.4f, 0f, 0.2f, 1f)
      start()
    }
  }
}
