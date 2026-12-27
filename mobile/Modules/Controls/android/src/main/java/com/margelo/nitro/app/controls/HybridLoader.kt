package com.margelo.nitro.app.controls

import android.content.res.ColorStateList
import android.widget.ProgressBar
import com.margelo.nitro.renderer.AndroidHost
import com.margelo.nitro.renderer.NativeView
import com.margelo.nitro.renderer.ViewOperations
import com.margelo.nitro.renderer.ViewState

class HybridLoader private constructor(private val view: ProgressBar, override val nativeState: ViewState) :
  HybridLoaderSpec(), NativeView, ViewOperations by nativeState {
  init {
    nativeState.bind(this)
  }

  override var color = 0xffffffff.toDouble()
    set(value) {
      field = value
      view.indeterminateTintList = ColorStateList.valueOf(ViewState.colorToArgb(value))
    }

  companion object : HybridLoaderSpec.Companion {
    override fun constructor(): HybridLoader {
      val view = ProgressBar(AndroidHost.context).apply { isIndeterminate = true }
      return HybridLoader(view, ViewState(view))
    }
  }
}
