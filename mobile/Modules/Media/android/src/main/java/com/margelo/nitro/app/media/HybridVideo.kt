package com.margelo.nitro.app.media

import com.margelo.nitro.core.Callback
import com.margelo.nitro.core.ErrorSource
import com.margelo.nitro.core.callOnUI
import com.margelo.nitro.renderer.AndroidHost
import com.margelo.nitro.renderer.NativeView
import com.margelo.nitro.renderer.ViewOperations
import com.margelo.nitro.renderer.ViewState

class HybridVideo private constructor(view: VideoView, override val nativeState: ViewState) :
  HybridVideoSpec(), NativeView, ViewOperations by nativeState {
  init {
    nativeState.bind(this)
    view.onReady = { onReady?.callOnUI(it.toDouble(), ErrorSource.UI_CALLBACK) }
  }

  override var uri by view::uri
  override var onReady: Callback<(Double) -> Unit>? = null

  companion object : HybridVideoSpec.Companion {
    override fun constructor(): HybridVideo {
      val view = VideoView(AndroidHost.context)
      return HybridVideo(view, ViewState(view))
    }
  }
}
