package com.margelo.nitro.app.media

import android.content.Context
import android.view.ViewGroup
import androidx.recyclerview.widget.LinearLayoutManager
import androidx.recyclerview.widget.PagerSnapHelper
import androidx.recyclerview.widget.RecyclerView

internal class PhotoPages(context: Context) : RecyclerView(context) {
  var deck: HybridPhotoDeck? = null
    set(value) {
      if (field === value) return
      field = value
      adapter = value?.let(::Pages)
      value?.let { scrollToPosition(it.nearest) }
    }

  val isResting get() = scrollState == SCROLL_STATE_IDLE
  val currentPage get() = deck?.let { findPage(it.nearest) }

  private val manager = object : LinearLayoutManager(context, HORIZONTAL, false) {
    override fun calculateExtraLayoutSpace(state: State, extraLayoutSpace: IntArray) = extraLayoutSpace.fill(getWidth())
  }

  init {
    layoutManager = manager
    itemAnimator = null
    overScrollMode = OVER_SCROLL_NEVER
    setHasFixedSize(true)
    PagerSnapHelper().attachToRecyclerView(this)
    addOnScrollListener(object : OnScrollListener() {
      override fun onScrollStateChanged(view: RecyclerView, state: Int) {
        if (state == SCROLL_STATE_DRAGGING) deck?.startPaging()
      }

      override fun onScrolled(view: RecyclerView, deltaX: Int, deltaY: Int) {
        getPosition()?.let { deck?.page(it) }
      }
    })
  }

  fun findPage(index: Int): PhotoPageView? = findViewHolderForAdapterPosition(index)?.itemView as? PhotoPageView

  fun eachPage(action: (PhotoPageView) -> Unit) {
    for (index in 0 until childCount) (getChildAt(index) as? PhotoPageView)?.let(action)
  }

  private fun getPosition(): Float? {
    val first = manager.findFirstVisibleItemPosition().takeIf { it != NO_POSITION } ?: return null
    val view = manager.findViewByPosition(first) ?: return null
    return first - view.left / width.toFloat()
  }

  private inner class Pages(private val deck: HybridPhotoDeck) : Adapter<PageHolder>() {
    override fun getItemCount() = deck.shownFiles.size

    override fun onCreateViewHolder(parent: ViewGroup, type: Int): PageHolder {
      val page = PhotoPageView(parent.context, checkNotNull(deck.pager))
      page.layoutParams = LayoutParams(LayoutParams.MATCH_PARENT, LayoutParams.MATCH_PARENT)
      return PageHolder(page)
    }

    override fun onBindViewHolder(holder: PageHolder, index: Int) = holder.page.show(deck.shownFiles[index])

    override fun onViewRecycled(holder: PageHolder) = holder.page.clear()
  }

  private class PageHolder(val page: PhotoPageView) : ViewHolder(page)
}
