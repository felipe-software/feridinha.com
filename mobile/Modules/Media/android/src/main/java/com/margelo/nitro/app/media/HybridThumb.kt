package com.margelo.nitro.app.media

import com.margelo.nitro.core.Callback
import com.margelo.nitro.core.ErrorSource
import com.margelo.nitro.core.callOnUI
import com.margelo.nitro.renderer.AndroidHost
import com.margelo.nitro.renderer.NativeView
import com.margelo.nitro.renderer.ViewOperations
import com.margelo.nitro.renderer.ViewState

class HybridThumb private constructor(private val view: ThumbView, override val nativeState: ViewState) :
  HybridThumbSpec(), NativeView, ViewOperations by nativeState {
  init {
    nativeState.bind(this)
  }

  override var file by view::file
  override var group by view::group
  override var hasDuration by view::hasDuration
  override var attempt by view::attempt

  override var isSelected: Boolean
    get() = view.isSelected
    set(value) { view.isSelected = value }

  override var onPress: Callback<() -> Unit>? = null
    set(value) {
      field = value
      view.setPress(value?.let { { it.callOnUI(ErrorSource.UI_CALLBACK) } })
    }

  override var onLongPress: Callback<() -> Unit>? = null
    set(value) {
      field = value
      view.setLongPress(value?.let { { it.callOnUI(ErrorSource.UI_CALLBACK) } })
    }

  companion object : HybridThumbSpec.Companion {
    override fun constructor(): HybridThumb {
      val view = ThumbView(AndroidHost.context)
      return HybridThumb(view, ViewState(view))
    }
  }
}
