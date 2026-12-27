package com.margelo.nitro.app.controls

import com.margelo.nitro.renderer.AndroidHost
import com.margelo.nitro.renderer.NativeView
import com.margelo.nitro.renderer.ViewOperations
import com.margelo.nitro.renderer.ViewState

class HybridReveal private constructor(private val view: RevealView, override val nativeState: ViewState) :
  HybridRevealSpec(), NativeView, ViewOperations by nativeState {
  init {
    nativeState.bind(this)
  }

  override var isRevealed by view::isRevealed

  override var originX: Double
    get() = view.originX.toDouble()
    set(value) { view.originX = value.toFloat() }

  override var originY: Double
    get() = view.originY.toDouble()
    set(value) { view.originY = value.toFloat() }

  override fun afterUpdate() {
    nativeState.afterUpdate()
    view.reveal()
  }

  companion object : HybridRevealSpec.Companion {
    override fun constructor(): HybridReveal {
      val view = RevealView(AndroidHost.context)
      return HybridReveal(view, ViewState(view))
    }
  }
}
