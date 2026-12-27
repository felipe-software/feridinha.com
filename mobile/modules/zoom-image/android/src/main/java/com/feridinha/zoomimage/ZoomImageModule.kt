package com.feridinha.zoomimage

import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class ZoomImageModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("ZoomImage")

    View(ZoomImageView::class) {
      Events("onDisplay", "onFail", "onTap", "onTurn", "onZoomedChange")
      Prop("isCurrent") { view: ZoomImageView, isCurrent: Boolean -> view.isCurrent = isCurrent }
      Prop("uri") { view: ZoomImageView, uri: String -> view.uri = uri }
    }
  }
}
