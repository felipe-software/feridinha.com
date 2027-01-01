package com.margelo.nitro.app.controls

import android.view.View
import com.margelo.nitro.core.Callback
import com.margelo.nitro.core.ErrorSource
import com.margelo.nitro.core.callOnUI
import com.margelo.nitro.renderer.AndroidHost
import com.margelo.nitro.renderer.NativeView
import com.margelo.nitro.renderer.ViewOperations
import com.margelo.nitro.renderer.ViewState
import kotlin.math.roundToInt

class HybridTouchable private constructor(private val view: TouchView, override val nativeState: ViewState) :
  HybridTouchableSpec(), NativeView, ViewOperations by nativeState {
  private var shownRipple: Pair<Double?, List<Float>>? = null

  init {
    nativeState.bind(this)
  }

  override var onPress: Callback<() -> Unit>? = null
    set(value) {
      field = value
      if (value == null) view.setOnClickListener(null)
      else view.setOnClickListener { value.callOnUI(ErrorSource.UI_CALLBACK) }
      view.isClickable = value != null
    }

  override var rippleColor: Double? = null
  override var role: TouchableRole? = null
  override var label: String? = null
  override var blocksTouches by view::blocksTouches
  override var isDisabled by view::isDisabled

  override var isSelected: Boolean
    get() = view.isSelected
    set(value) { view.isSelected = value }

  override var isInvisible: Boolean
    get() = view.visibility != View.VISIBLE
    set(value) { view.visibility = if (value) View.INVISIBLE else View.VISIBLE }

  override fun scrollIntoView(margin: Double) = view.scrollIntoView((margin * nativeState.density).roundToInt())

  override fun afterUpdate() {
    nativeState.afterUpdate()
    view.describe(role, label)
    val corners = nativeState.cornerPixels
    val ripple = rippleColor to corners.asList()
    if (ripple == shownRipple) return
    shownRipple = ripple
    view.showRipple(rippleColor?.let(ViewState::colorToArgb), corners)
  }

  companion object : HybridTouchableSpec.Companion {
    override fun constructor(): HybridTouchable {
      val view = TouchView(AndroidHost.context)
      return HybridTouchable(view, ViewState(view))
    }
  }
}
