package com.feridinha.sharesheet

import android.content.Intent
import android.os.Bundle
import com.feridinha.app.keepViewsLaidOut
import com.feridinha.app.trackFrames
import com.margelo.nitro.app.device.Launches
import com.margelo.nitroui.runtime.NitroActivity

class ShareActivity : NitroActivity() {
  override fun onCreate(savedInstanceState: Bundle?) {
    Launches.receiveFirst(this, savedInstanceState)
    super.onCreate(savedInstanceState)
    keepViewsLaidOut()
    trackFrames()
    ShareShortcut.publish(applicationContext)
  }

  override fun onNewIntent(intent: Intent) {
    super.onNewIntent(intent)
    Launches.receive(intent)
  }
}
