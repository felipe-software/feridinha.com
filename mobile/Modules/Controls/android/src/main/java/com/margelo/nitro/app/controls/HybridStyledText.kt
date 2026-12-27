package com.margelo.nitro.app.controls

import android.text.TextPaint
import android.view.View
import androidx.fragment.app.FragmentActivity
import com.margelo.nitro.renderer.ActivityAttachment
import com.margelo.nitro.renderer.AndroidHost
import com.margelo.nitro.renderer.NativeView
import com.margelo.nitro.renderer.ViewOperations
import com.margelo.nitro.renderer.ViewState

private const val MEASURE_SIZE = 100f
private const val FOREGROUND = 0xf8f8f8ff.toDouble()

class HybridStyledText private constructor(private val view: StyledTextView, override val nativeState: ViewState) :
  HybridStyledTextSpec(), NativeView, ViewOperations by nativeState, ActivityAttachment {
  private var style = TextStyle()

  init {
    nativeState.bind(this)
    AndroidHost.register(this)
  }

  override var text: String
    get() = style.text
    set(value) { style = style.copy(text = value) }

  override var family: TextFamily
    get() = style.family
    set(value) { style = style.copy(family = value) }

  override var weight: Double
    get() = style.weight.toDouble()
    set(value) { style = style.copy(weight = value.toInt()) }

  override var fontSize: Double
    get() = style.fontSize.toDouble()
    set(value) { style = style.copy(fontSize = value.toFloat()) }

  override var lineHeight: Double?
    get() = style.lineHeight?.toDouble()
    set(value) { style = style.copy(lineHeight = value?.toFloat()) }

  override var tracking: Double
    get() = style.tracking.toDouble()
    set(value) { style = style.copy(tracking = value.toFloat()) }

  override var maxScale: Double
    get() = style.maxScale.toDouble()
    set(value) { style = style.copy(maxScale = value.toFloat()) }

  override var lines: Double
    get() = if (style.lines == Int.MAX_VALUE) 0.0 else style.lines.toDouble()
    set(value) { style = style.copy(lines = if (value == 0.0) Int.MAX_VALUE else value.toInt()) }

  override var ellipsis: TextEllipsis
    get() = style.ellipsis
    set(value) { style = style.copy(ellipsis = value) }

  override var isCentered: Boolean
    get() = style.isCentered
    set(value) { style = style.copy(isCentered = value) }

  override var isBalanced: Boolean
    get() = style.isBalanced
    set(value) { style = style.copy(isBalanced = value) }

  override var color = FOREGROUND
    set(value) {
      field = value
      view.paint.color = ViewState.colorToArgb(value)
      view.invalidate()
    }

  override var shadowColor: Double? = null
    set(value) {
      field = value
      view.showShadow(value?.let(ViewState::colorToArgb))
    }

  override var isLive = false
    set(value) {
      field = value
      view.accessibilityLiveRegion = if (value) View.ACCESSIBILITY_LIVE_REGION_POLITE else View.ACCESSIBILITY_LIVE_REGION_NONE
    }

  override var isPrivate by view::isPrivate

  override var role = TextRole.TEXT
    set(value) {
      field = value
      view.isHeader = value == TextRole.HEADER
      view.importantForAccessibility =
        if (value == TextRole.HIDDEN) View.IMPORTANT_FOR_ACCESSIBILITY_NO else View.IMPORTANT_FOR_ACCESSIBILITY_YES
    }

  override fun afterUpdate() {
    nativeState.afterUpdate()
    if (style == view.style) return
    view.show(style)
    nativeState.layoutNode.markDirty()
  }

  override fun onActivityAttached(activity: FragmentActivity) {
    if (style.text.isEmpty()) return
    view.show(style)
    nativeState.layoutNode.markDirty()
  }

  override fun onActivityDetached() = Unit

  companion object : HybridStyledTextSpec.Companion {
    override fun constructor(): HybridStyledText {
      val view = StyledTextView(AndroidHost.context)
      view.paint.color = ViewState.colorToArgb(FOREGROUND)
      view.importantForAccessibility = View.IMPORTANT_FOR_ACCESSIBILITY_YES
      return HybridStyledText(view, ViewState(view, view.measure))
    }

    override fun measureEms(text: String, family: TextFamily, weight: Double): Double {
      val paint = TextPaint(TextPaint.ANTI_ALIAS_FLAG)
      paint.typeface = TextFonts.find(family, weight.toInt())
      paint.textSize = MEASURE_SIZE
      return (paint.measureText(text) / MEASURE_SIZE).toDouble()
    }
  }
}
