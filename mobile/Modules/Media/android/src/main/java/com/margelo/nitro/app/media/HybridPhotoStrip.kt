package com.margelo.nitro.app.media

import com.margelo.nitro.renderer.AndroidHost
import com.margelo.nitro.renderer.NativeView
import com.margelo.nitro.renderer.ViewOperations
import com.margelo.nitro.renderer.ViewState

class HybridPhotoStrip private constructor(private val view: PhotoStripView, override val nativeState: ViewState) :
  HybridPhotoStripSpec(), NativeView, ViewOperations by nativeState {
  init {
    nativeState.bind(this)
  }

  override var deck: HybridPhotoDeckSpec? = null
    set(value) {
      field = value
      view.deck = value as HybridPhotoDeck?
    }

  companion object : HybridPhotoStripSpec.Companion {
    override fun constructor(): HybridPhotoStrip {
      val view = PhotoStripView(AndroidHost.context)
      return HybridPhotoStrip(view, ViewState(view))
    }
  }
}
