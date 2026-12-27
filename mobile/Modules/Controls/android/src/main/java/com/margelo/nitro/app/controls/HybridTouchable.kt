package com.margelo.nitro.app.controls

import com.margelo.nitro.app.analytics.Tracking
import com.margelo.nitro.core.Callback
import com.margelo.nitro.core.ErrorSource
import com.margelo.nitro.core.callOnUI
import com.margelo.nitro.renderer.AndroidHost
import com.margelo.nitro.renderer.NativeView
import com.margelo.nitro.renderer.ViewOperations
import com.margelo.nitro.renderer.ViewState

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
      else view.setOnClickListener { press(value) }
      view.isClickable = value != null
    }

  override var rippleColor: Double? = null
  override var role: TouchableRole? = null
  override var label: String? = null
  override var isPrivate = false
  override var blocksTouches by view::blocksTouches
  override var isDisabled by view::isDisabled

  private fun press(onPress: Callback<() -> Unit>) {
    if (role == TouchableRole.BUTTON) Tracking.captureTap(label.takeUnless { isPrivate })
    onPress.callOnUI(ErrorSource.UI_CALLBACK)
  }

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
