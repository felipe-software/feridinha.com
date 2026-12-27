package com.feridinha.app

import android.app.Activity
import android.view.View
import android.view.ViewGroup

fun Activity.keepViewsLaidOut() {
  if (!SESSION_REPLAY) return
  val root = window.decorView
  root.viewTreeObserver.addOnPreDrawListener {
    markLaidOut(root)
    true
  }
}

private fun markLaidOut(view: View) {
  val hasFrame = view.width > 0 && view.height > 0
  if (hasFrame && !view.isLaidOut && !view.isLayoutRequested) view.layout(view.left, view.top, view.right, view.bottom)
  if (view !is ViewGroup) return
  for (index in 0 until view.childCount) markLaidOut(view.getChildAt(index))
}
