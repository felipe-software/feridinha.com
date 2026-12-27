package com.feridinha.sharesheet

import android.content.Intent
import android.os.Bundle
import com.facebook.react.ReactActivity
import com.facebook.react.ReactActivityDelegate
import com.facebook.react.defaults.DefaultReactActivityDelegate

open class ShareActivity : ReactActivity() {
  var closesWhenHidden = false

  protected open val sharedText: String?
    get() = intent.getStringExtra(Intent.EXTRA_TEXT).orEmpty()

  override fun getMainComponentName() = "ShareSheet"

  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(null)
    ShareShortcut.publish(this)
  }

  override fun onStop() {
    super.onStop()
    if (closesWhenHidden) finish()
  }

  override fun createReactActivityDelegate(): ReactActivityDelegate =
    object : DefaultReactActivityDelegate(this, mainComponentName, true) {
      override fun getLaunchOptions() = Bundle().apply {
        sharedText?.let { putString("sharedText", it) }
      }
    }
}
