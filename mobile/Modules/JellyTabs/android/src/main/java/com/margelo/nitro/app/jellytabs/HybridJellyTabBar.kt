package com.margelo.nitro.app.jellytabs

import com.margelo.nitro.core.Callback
import com.margelo.nitro.core.ErrorSource
import com.margelo.nitro.core.callOnUI
import com.margelo.nitro.renderer.AndroidHost
import com.margelo.nitro.renderer.NativeView
import com.margelo.nitro.renderer.ViewOperations
import com.margelo.nitro.renderer.ViewState

private const val OPAQUE_BLACK = 255.0

class HybridJellyTabBar private constructor(private val bar: JellyTabBarView, override val nativeState: ViewState) :
  HybridJellyTabBarSpec(), NativeView, ViewOperations by nativeState {
  init {
    nativeState.bind(this)
    bar.onTabPress = { onTabPress?.callOnUI(it.toDouble(), ErrorSource.UI_CALLBACK) }
  }

  override var onTabPress: Callback<(index: Double) -> Unit>? = null

  override var tabs: Array<JellyTabItem> = emptyArray()
    set(value) {
      field = value
      bar.setTabs(value.toList())
    }

  override var selectedIndex: Double = 0.0
    set(value) {
      field = value
      bar.setSelectedIndex(value.toInt())
    }

  override var accentColor: Double = OPAQUE_BLACK
    set(value) {
      field = value
      bar.setAccentColor(ViewState.colorToArgb(value))
    }

  override var activeContentColor: Double = OPAQUE_BLACK
    set(value) {
      field = value
      bar.setActiveContentColor(ViewState.colorToArgb(value))
    }

  override var inactiveContentColor: Double = OPAQUE_BLACK
    set(value) {
      field = value
      bar.setInactiveContentColor(ViewState.colorToArgb(value))
    }

  override var outlineColor: Double = OPAQUE_BLACK
    set(value) {
      field = value
      bar.setOutlineColor(ViewState.colorToArgb(value))
    }

  override var surfaceColor: Double = OPAQUE_BLACK
    set(value) {
      field = value
      bar.setSurfaceColor(ViewState.colorToArgb(value))
    }

  override fun afterUpdate() {
    nativeState.afterUpdate()
    bar.commitTabs()
  }

  companion object : HybridJellyTabBarSpec.Companion {
    override fun constructor(): HybridJellyTabBar {
      val bar = JellyTabBarView(AndroidHost.context)
      return HybridJellyTabBar(bar, ViewState(bar))
    }
  }
}
