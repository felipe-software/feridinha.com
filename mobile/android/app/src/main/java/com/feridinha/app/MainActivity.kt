package com.feridinha.app

import android.content.Intent
import android.os.Bundle
import androidx.core.view.WindowCompat
import com.feridinha.sharesheet.ShareShortcut
import com.margelo.nitro.app.device.Launches
import com.margelo.nitroui.runtime.NitroActivity

class MainActivity : NitroActivity() {
  override fun onCreate(savedInstanceState: Bundle?) {
    Launches.receiveFirst(this, savedInstanceState)
    super.onCreate(savedInstanceState)
    useLightSystemBarIcons()
    keepViewsLaidOut()
    trackFrames()
    ShareShortcut.publish(applicationContext)
  }

  override fun onNewIntent(intent: Intent) {
    super.onNewIntent(intent)
    Launches.receive(intent)
  }

  private fun useLightSystemBarIcons() {
    val bars = WindowCompat.getInsetsController(window, window.decorView)
    bars.isAppearanceLightStatusBars = false
    bars.isAppearanceLightNavigationBars = false
  }
}
