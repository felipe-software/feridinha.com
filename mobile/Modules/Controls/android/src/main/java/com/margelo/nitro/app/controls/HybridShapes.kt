package com.margelo.nitro.app.controls

import com.margelo.nitro.renderer.AndroidHost
import com.margelo.nitro.renderer.NativeView
import com.margelo.nitro.renderer.ViewOperations
import com.margelo.nitro.renderer.ViewState

class HybridShapes private constructor(private val view: ShapesView, override val nativeState: ViewState) :
  HybridShapesSpec(), NativeView, ViewOperations by nativeState {
  init {
    nativeState.bind(this)
  }

  override var unitsWide: Double
    get() = view.unitsWide.toDouble()
    set(value) { view.unitsWide = value.toFloat() }

  override var fills: Array<ShapeFill> = emptyArray()
    set(value) {
      field = value
      view.show(value)
    }

  companion object : HybridShapesSpec.Companion {
    override fun constructor(): HybridShapes {
      val view = ShapesView(AndroidHost.context)
      return HybridShapes(view, ViewState(view))
    }
  }
}
