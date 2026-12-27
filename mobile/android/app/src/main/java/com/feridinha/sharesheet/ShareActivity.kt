package com.feridinha.sharesheet

import android.content.Intent
import android.os.Bundle
import com.margelo.nitro.app.device.Launches
import com.margelo.nitroui.runtime.NitroActivity

class ShareActivity : NitroActivity() {
  override fun onCreate(savedInstanceState: Bundle?) {
    Launches.receiveFirst(this, savedInstanceState)
    super.onCreate(savedInstanceState)
    ShareShortcut.publish(applicationContext)
  }

  override fun onNewIntent(intent: Intent) {
    super.onNewIntent(intent)
    Launches.receive(intent)
  }
}
