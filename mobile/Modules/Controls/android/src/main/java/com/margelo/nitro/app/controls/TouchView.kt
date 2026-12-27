package com.margelo.nitro.app.controls

import android.annotation.SuppressLint
import android.content.Context
import android.content.res.ColorStateList
import android.graphics.Color
import android.graphics.Rect
import android.graphics.drawable.GradientDrawable
import android.graphics.drawable.RippleDrawable
import android.view.MotionEvent
import android.view.ViewParent
import android.view.accessibility.AccessibilityNodeInfo
import android.widget.Button
import android.widget.HorizontalScrollView
import androidx.core.view.ScrollingView
import androidx.core.view.ViewCompat
import com.margelo.nitro.renderer.NitroViewGroup

internal class TouchView(context: Context) : NitroViewGroup(context) {
  var blocksTouches = false
  var isDisabled = false
  var isButton = false

  fun showRipple(color: Int?, corners: FloatArray) {
    foreground = color?.let {
      val mask = GradientDrawable().apply {
        cornerRadii = corners
        setColor(Color.WHITE)
      }
      RippleDrawable(ColorStateList.valueOf(it), null, mask)
    }
  }

  @SuppressLint("ClickableViewAccessibility")
  override fun onTouchEvent(event: MotionEvent): Boolean {
    if (isDisabled) return true
    val isHandled = super.onTouchEvent(event)
    if (isClickable && event.actionMasked == MotionEvent.ACTION_DOWN && !isInScroller()) {
      drawableHotspotChanged(event.x, event.y)
      isPressed = true
    }
    return isHandled || blocksTouches
  }

  override fun getAccessibilityClassName(): CharSequence =
    if (isButton) Button::class.java.name else super.getAccessibilityClassName()

  override fun onInitializeAccessibilityNodeInfo(info: AccessibilityNodeInfo) {
    super.onInitializeAccessibilityNodeInfo(info)
    if (isDisabled) info.isEnabled = false
  }

  fun describe(role: TouchableRole?, label: String?) {
    isButton = role == TouchableRole.BUTTON
    contentDescription = label
    importantForAccessibility = when (role) {
      TouchableRole.HIDDEN -> IMPORTANT_FOR_ACCESSIBILITY_NO_HIDE_DESCENDANTS
      null -> IMPORTANT_FOR_ACCESSIBILITY_AUTO
      else -> IMPORTANT_FOR_ACCESSIBILITY_YES
    }
    ViewCompat.setScreenReaderFocusable(this, role == TouchableRole.GROUP)
  }

  fun scrollIntoView(margin: Int) {
    post { requestRectangleOnScreen(Rect(-margin, 0, width + margin, height)) }
  }

  private fun isInScroller() = generateSequence(parent, ViewParent::getParent).any { it is ScrollingView || it.isSidewaysScroller() }

  private fun ViewParent.isSidewaysScroller() =
    this is HorizontalScrollView && (canScrollHorizontally(1) || canScrollHorizontally(-1))
}
