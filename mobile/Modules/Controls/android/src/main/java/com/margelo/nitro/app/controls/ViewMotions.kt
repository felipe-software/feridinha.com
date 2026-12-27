package com.margelo.nitro.app.controls

import android.animation.Animator
import android.animation.AnimatorListenerAdapter
import android.animation.TimeInterpolator
import android.animation.ValueAnimator
import android.view.View
import androidx.dynamicanimation.animation.DynamicAnimation
import androidx.dynamicanimation.animation.DynamicAnimation.ViewProperty
import androidx.dynamicanimation.animation.SpringAnimation
import androidx.dynamicanimation.animation.SpringForce
import java.util.WeakHashMap
import kotlin.math.sqrt

internal class ViewMotions private constructor(private val view: View) {
  private val stops = HashMap<ViewProperty, () -> Unit>()

  fun set(property: ViewProperty, value: Float) {
    stop(property)
    property.setValue(view, value)
  }

  fun animate(property: ViewProperty, end: Float, duration: Long, delay: Long, curve: TimeInterpolator, run: MotionRun) {
    stop(property)
    val animator = ValueAnimator.ofFloat(property.getValue(view), end)
    animator.duration = duration
    animator.startDelay = delay
    animator.interpolator = curve
    animator.addUpdateListener { property.setValue(view, it.animatedValue as Float) }
    animator.addListener(object : AnimatorListenerAdapter() {
      private var isCanceled = false

      override fun onAnimationCancel(animation: Animator) {
        isCanceled = true
      }

      override fun onAnimationEnd(animation: Animator) {
        if (isCanceled) return
        stops -= property
        run.finishOne()
      }
    })
    stops[property] = animator::cancel
    animator.start()
  }

  fun spring(property: ViewProperty, end: Float, spring: MotionSpring, velocity: Float, run: MotionRun) {
    stop(property)
    val ratio = spring.damping / (2 * sqrt(spring.stiffness))
    val animation = SpringAnimation(view, property)
    animation.spring = SpringForce(end).setStiffness(spring.stiffness.toFloat()).setDampingRatio(ratio.toFloat())
    animation.setStartVelocity(velocity)
    animation.addEndListener(DynamicAnimation.OnAnimationEndListener { _, isCanceled, _, _ ->
      if (isCanceled) return@OnAnimationEndListener
      stops -= property
      run.finishOne()
    })
    val start = Runnable(animation::start)
    stops[property] = {
      view.removeCallbacks(start)
      animation.cancel()
    }
    val delay = spring.delay ?: 0.0
    if (delay > 0) view.postDelayed(start, delay.toLong()) else start.run()
  }

  fun stopAll() = stops.keys.toList().forEach(::stop)

  private fun stop(property: ViewProperty) {
    stops.remove(property)?.invoke()
  }

  companion object {
    private val motions = WeakHashMap<View, ViewMotions>()

    fun of(view: View) = motions.getOrPut(view) { ViewMotions(view) }
  }
}
