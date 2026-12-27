package com.margelo.nitro.app.analytics

import android.app.Activity
import android.app.Application
import android.os.Bundle
import android.view.View
import android.view.ViewGroup

internal object ReplayLayout : Application.ActivityLifecycleCallbacks {
  override fun onActivityCreated(activity: Activity, savedState: Bundle?) {
    val root = activity.window.decorView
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

  override fun onActivityStarted(activity: Activity) = Unit
  override fun onActivityResumed(activity: Activity) = Unit
  override fun onActivityPaused(activity: Activity) = Unit
  override fun onActivityStopped(activity: Activity) = Unit
  override fun onActivitySaveInstanceState(activity: Activity, state: Bundle) = Unit
  override fun onActivityDestroyed(activity: Activity) = Unit
}
