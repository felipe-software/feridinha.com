package com.margelo.nitro.app.media

import com.margelo.nitro.core.Callback
import com.margelo.nitro.core.ErrorSource
import com.margelo.nitro.core.callOnUI
import com.margelo.nitro.renderer.AndroidHost
import com.margelo.nitro.renderer.NativeView
import com.margelo.nitro.renderer.ViewOperations
import com.margelo.nitro.renderer.ViewState

class HybridPhotoPager private constructor(private val view: PhotoPagerView, override val nativeState: ViewState) :
  HybridPhotoPagerSpec(), NativeView, ViewOperations by nativeState {
  init {
    nativeState.bind(this)
    view.onClosed = { onClosed?.callOnUI(ErrorSource.UI_CALLBACK) }
  }

  override var deck: HybridPhotoDeckSpec? = null
    set(value) {
      field = value
      view.deck = value as HybridPhotoDeck?
    }

  override var topInset: Double
    get() = view.topInset.toDouble()
    set(value) { view.topInset = value.toFloat() }

  override var bottomInset: Double
    get() = view.bottomInset.toDouble()
    set(value) { view.bottomInset = value.toFloat() }

  override var onClosed: Callback<() -> Unit>? = null

  override fun afterUpdate() {
    nativeState.afterUpdate()
    view.updateFraming(isAnimated = false)
  }

  companion object : HybridPhotoPagerSpec.Companion {
    override fun constructor(): HybridPhotoPager {
      val view = PhotoPagerView(AndroidHost.context)
      return HybridPhotoPager(view, ViewState(view))
    }
  }
}
