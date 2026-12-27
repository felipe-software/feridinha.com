package com.margelo.nitro.app.controls

import android.animation.TimeInterpolator
import android.view.View
import android.view.ViewGroup
import android.view.animation.LinearInterpolator
import android.view.animation.PathInterpolator
import android.widget.HorizontalScrollView
import androidx.core.view.descendants
import androidx.dynamicanimation.animation.DynamicAnimation
import androidx.dynamicanimation.animation.DynamicAnimation.ViewProperty
import com.margelo.nitro.core.Callback
import com.margelo.nitro.renderer.HybridViewSpec
import com.margelo.nitro.renderer.ViewState

private val LINEAR = LinearInterpolator()

class HybridMotion : HybridMotionSpec() {
  companion object : HybridMotionSpec.Companion {
    override fun set(view: HybridViewSpec, target: MotionTarget) {
      val native = ViewState.of(view).view
      target.toValues(native).forEach { (property, value) -> ViewMotions.of(native).set(property, value) }
    }

    override fun animate(view: HybridViewSpec, target: MotionTarget, timing: MotionTiming, onEnd: Callback<() -> Unit>?) {
      val native = ViewState.of(view).view
      val values = target.toValues(native)
      val run = MotionRun(values.size, onEnd)
      val curve = timing.curve?.toInterpolator() ?: LINEAR
      val delay = timing.delay?.toLong() ?: 0
      values.forEach { (property, value) ->
        ViewMotions.of(native).animate(property, value, timing.duration.toLong(), delay, curve, run)
      }
    }

    override fun spring(view: HybridViewSpec, target: MotionTarget, spring: MotionSpring, onEnd: Callback<() -> Unit>?) {
      val native = ViewState.of(view).view
      val values = target.toValues(native)
      val run = MotionRun(values.size, onEnd)
      val velocity = (spring.velocity ?: 0.0).toFloat() * native.resources.displayMetrics.density
      values.forEach { (property, value) -> ViewMotions.of(native).spring(property, value, spring, velocity, run) }
    }

    override fun copyScroll(from: HybridViewSpec, to: HybridViewSpec) {
      val offset = findSidewaysScroller(from)?.scrollX ?: return
      findSidewaysScroller(to)?.scrollTo(offset, 0)
    }

    private fun findSidewaysScroller(view: HybridViewSpec) =
      (ViewState.of(view).view as? ViewGroup)?.descendants?.firstOrNull { it is HorizontalScrollView }

    override fun stop(view: HybridViewSpec) = ViewMotions.of(ViewState.of(view).view).stopAll()

    private fun MotionTarget.toValues(view: View): List<Pair<ViewProperty, Float>> {
      val density = view.resources.displayMetrics.density
      return buildList {
        opacity?.let { add(DynamicAnimation.ALPHA to it.toFloat()) }
        x?.let { add(DynamicAnimation.TRANSLATION_X to it.toFloat() * density) }
        y?.let { add(DynamicAnimation.TRANSLATION_Y to it.toFloat() * density) }
        rotation?.let { add(DynamicAnimation.ROTATION to it.toFloat()) }
        scale?.let {
          add(DynamicAnimation.SCALE_X to it.toFloat())
          add(DynamicAnimation.SCALE_Y to it.toFloat())
        }
      }
    }

    private fun DoubleArray.toInterpolator(): TimeInterpolator =
      PathInterpolator(this[0].toFloat(), this[1].toFloat(), this[2].toFloat(), this[3].toFloat())
  }
}
