package com.margelo.nitro.app.device

import androidx.activity.OnBackPressedCallback
import androidx.fragment.app.FragmentActivity
import com.margelo.nitro.renderer.ActivityAttachment
import com.margelo.nitro.renderer.AndroidHost

internal object BackHandler : ActivityAttachment {
  private var callback: OnBackPressedCallback? = null

  var onBack: (() -> Unit)? = null
    set(value) {
      field = value
      callback?.isEnabled = value != null
      if (callback == null && value != null) {
        AndroidHost.register(this)
        onActivityAttached(AndroidHost.activity)
      }
    }

  override fun onActivityAttached(activity: FragmentActivity) {
    val next = object : OnBackPressedCallback(onBack != null) {
      override fun handleOnBackPressed() {
        onBack?.invoke()
      }
    }
    callback?.remove()
    callback = next
    activity.onBackPressedDispatcher.addCallback(next)
  }

  override fun onActivityDetached() {
    callback?.remove()
    callback = null
  }
}
