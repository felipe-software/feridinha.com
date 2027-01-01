package com.margelo.nitro.app.media

import com.margelo.nitro.core.Callback
import com.margelo.nitro.core.ErrorSource
import com.margelo.nitro.core.callOnUI
import com.margelo.nitro.renderer.AndroidHost
import com.margelo.nitro.renderer.NativeView
import com.margelo.nitro.renderer.ViewOperations
import com.margelo.nitro.renderer.ViewState

class HybridPicture private constructor(view: PictureView, override val nativeState: ViewState) :
  HybridPictureSpec(), NativeView, ViewOperations by nativeState {
  init {
    nativeState.bind(this)
    view.onReady = { onReady?.callOnUI(it.toDouble(), ErrorSource.UI_CALLBACK) }
    view.onFail = { onFail?.callOnUI(ErrorSource.UI_CALLBACK) }
  }

  override var uri by view::uri
  override var isPixelArt by view::isPixelArt
  override var onReady: Callback<(Double) -> Unit>? = null
  override var onFail: Callback<() -> Unit>? = null

  companion object : HybridPictureSpec.Companion {
    override fun constructor(): HybridPicture {
      val view = PictureView(AndroidHost.context)
      return HybridPicture(view, ViewState(view))
    }
  }
}
