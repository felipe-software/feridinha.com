package com.margelo.nitro.app.controls

import android.view.View
import androidx.core.view.OnApplyWindowInsetsListener
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsAnimationCompat
import androidx.core.view.WindowInsetsCompat

private const val KEYBOARD_TIMEOUT = 400L

internal class KeyboardFollower(private val view: View, onReady: () -> Unit) :
  WindowInsetsAnimationCompat.Callback(DISPATCH_MODE_CONTINUE_ON_SUBTREE), OnApplyWindowInsetsListener {
  private val keyboard = WindowInsetsCompat.Type.ime()
  private val bars = WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout()
  private val animations = mutableSetOf<WindowInsetsAnimationCompat>()
  private var onReady: (() -> Unit)? = onReady
  private val timeout = Runnable(::notifyReady)

  fun start() {
    ViewCompat.setWindowInsetsAnimationCallback(view, this)
    ViewCompat.setOnApplyWindowInsetsListener(view, this)
    ViewCompat.requestApplyInsets(view)
    view.postDelayed(timeout, KEYBOARD_TIMEOUT)
  }

  override fun onApplyWindowInsets(view: View, insets: WindowInsetsCompat): WindowInsetsCompat {
    if (animations.isEmpty()) follow(insets)
    return insets
  }

  override fun onPrepare(animation: WindowInsetsAnimationCompat) {
    if (animation.typeMask and keyboard != 0) animations += animation
  }

  override fun onProgress(
    insets: WindowInsetsCompat,
    runningAnimations: MutableList<WindowInsetsAnimationCompat>,
  ): WindowInsetsCompat {
    if (animations.isNotEmpty()) follow(insets)
    return insets
  }

  override fun onEnd(animation: WindowInsetsAnimationCompat) {
    if (animations.remove(animation) && animations.isEmpty()) ViewCompat.getRootWindowInsets(view)?.let(::follow)
  }

  private fun follow(insets: WindowInsetsCompat) {
    val height = insets.getInsets(keyboard).bottom
    view.translationY = -maxOf(0, height - insets.getInsets(bars).bottom).toFloat()
    if (height > 0) notifyReady()
  }

  private fun notifyReady() {
    view.removeCallbacks(timeout)
    onReady?.invoke()
    onReady = null
  }
}
