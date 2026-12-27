package com.margelo.nitro.app.controls

import android.content.Context
import android.graphics.Canvas
import android.text.Layout
import android.text.SpannableString
import android.text.StaticLayout
import android.text.TextPaint
import android.text.TextUtils
import android.util.TypedValue
import android.view.View
import android.view.accessibility.AccessibilityEvent
import android.view.accessibility.AccessibilityNodeInfo
import android.widget.TextView
import com.margelo.nitro.renderer.LayoutNode
import kotlin.math.ceil
import kotlin.math.max
import kotlin.math.min

private const val SHADOW_RADIUS = 6f
private const val ROUNDING_SLACK = 1

internal class StyledTextView(context: Context) : View(context) {
  val paint = TextPaint(TextPaint.ANTI_ALIAS_FLAG)
  var isHeader = false
  var isPrivate = false

  private val density get() = resources.displayMetrics.density
  private var content: CharSequence = ""
  private var layout: Layout? = null
  private var linesWidth = 0
  private var fullWidth = 0

  var style = TextStyle()
    private set

  val measure = LayoutNode.Measure { width, widthMode, _, _ ->
    val limit = if (widthMode == LayoutNode.MEASURE_UNDEFINED) Int.MAX_VALUE else ceil(width * density).toInt()
    val shown = layOut(min(limit, fullWidth))
    LayoutNode.measuredSize(linesWidth / density, shown.height / density)
  }

  fun show(next: TextStyle) {
    val isTextChanged = next.text != style.text
    style = next
    val size = scale(next.fontSize)
    paint.typeface = TextFonts.find(next.family, next.weight)
    paint.textSize = size
    paint.letterSpacing = next.tracking / next.fontSize
    content = next.lineHeight?.let { height ->
      SpannableString(next.text).apply { setSpan(CenteredLineHeight(ceil(scale(height)).toInt()), 0, length, 0) }
    } ?: next.text
    fullWidth = ceil(Layout.getDesiredWidth(content, paint)).toInt()
    layout = null
    invalidate()
    if (isTextChanged) sendAccessibilityEvent(AccessibilityEvent.TYPE_WINDOW_CONTENT_CHANGED)
  }

  fun showShadow(color: Int?) {
    if (color == null) paint.clearShadowLayer() else paint.setShadowLayer(SHADOW_RADIUS * density, 0f, 0f, color)
    invalidate()
  }

  private fun scale(value: Float): Float {
    val scaled = TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_SP, value, resources.displayMetrics)
    return if (style.maxScale > 0) min(scaled, value * density * style.maxScale) else scaled
  }

  private fun layOut(available: Int): Layout {
    val width = if (fullWidth - available <= ROUNDING_SLACK) max(available, fullWidth) else available
    layout?.takeIf { canReuse(it, width) }?.let { return it }
    val isClipped = style.ellipsis == TextEllipsis.NONE && style.lines == 1
    val next = StaticLayout.Builder.obtain(content, 0, content.length, paint, if (isClipped) fullWidth else width)
      .setIncludePad(false)
      .setMaxLines(style.lines)
      .setAlignment(if (style.isCentered) Layout.Alignment.ALIGN_CENTER else Layout.Alignment.ALIGN_NORMAL)
      .setBreakStrategy(if (style.isBalanced) Layout.BREAK_STRATEGY_BALANCED else Layout.BREAK_STRATEGY_HIGH_QUALITY)
      .setEllipsize(
        when (style.ellipsis) {
          TextEllipsis.TAIL -> TextUtils.TruncateAt.END.takeIf { style.lines < Int.MAX_VALUE }
          TextEllipsis.MIDDLE -> TextUtils.TruncateAt.MIDDLE
          TextEllipsis.NONE -> null
        },
      )
      .build()
    layout = next
    val widest = (0 until next.lineCount).maxOfOrNull(next::getLineWidth) ?: 0f
    linesWidth = min(ceil(widest).toInt(), width)
    return next
  }

  private fun canReuse(shown: Layout, width: Int): Boolean {
    if (shown.width == width) return true
    val isWhole = shown.lineCount == 1 && shown.getEllipsisCount(0) == 0
    return width >= linesWidth - ROUNDING_SLACK && (isWhole || width < shown.width)
  }

  override fun onDraw(canvas: Canvas) {
    if (content.isEmpty()) return
    val shown = layOut(width)
    if (!style.isCentered) return shown.draw(canvas)
    canvas.save()
    canvas.translate((width - shown.width) / 2f, 0f)
    shown.draw(canvas)
    canvas.restore()
  }

  override fun getContentDescription(): CharSequence? = if (isPrivate) NO_CAPTURE else super.getContentDescription()

  override fun getAccessibilityClassName(): CharSequence = TextView::class.java.name

  override fun onInitializeAccessibilityNodeInfo(info: AccessibilityNodeInfo) {
    super.onInitializeAccessibilityNodeInfo(info)
    if (isPrivate) info.contentDescription = null
    info.text = style.text
    if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.P) info.isHeading = isHeader
  }
}
