package com.margelo.nitro.app.media

import android.graphics.RectF
import android.view.View
import android.view.ViewParent
import androidx.core.view.ScrollingView

internal object ThumbCells {
  private val cells = LinkedHashSet<ThumbView>()

  var flying: ThumbView? = null
    set(value) {
      val previous = field
      field = value
      previous?.invalidate()
      value?.invalidate()
    }

  fun add(view: ThumbView) {
    cells += view
  }

  fun remove(view: ThumbView) {
    cells -= view
    if (flying === view) flying = null
  }

  fun findShown(group: String, name: String): ThumbView? =
    cells.firstOrNull { it.group == group && it.file?.name == name }?.takeIf(::isCenterShown)

  private fun isCenterShown(cell: ThumbView): Boolean {
    val scroller = generateSequence(cell.parent, ViewParent::getParent).firstOrNull { it is ScrollingView } as? View
    val area = getWindowRect(scroller ?: return true)
    return area.contains(area.centerX(), getWindowRect(cell).centerY())
  }

  fun getWindowRect(view: View): RectF {
    val location = IntArray(2).also(view::getLocationInWindow)
    val left = location[0].toFloat()
    val top = location[1].toFloat()
    return RectF(left, top, left + view.width, top + view.height)
  }
}
