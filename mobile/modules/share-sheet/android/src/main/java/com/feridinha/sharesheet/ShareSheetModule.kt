package com.feridinha.sharesheet

import android.app.StatusBarManager
import android.content.ComponentName
import android.content.Intent
import android.graphics.drawable.Icon
import android.os.Build
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class ShareSheetModule : Module() {
  private val activity
    get() = appContext.currentActivity ?: throw Exceptions.MissingActivity()

  override fun definition() = ModuleDefinition {
    Name("ShareSheet")

    Constant("canAddTile") { Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU }

    OnCreate {
      appContext.reactContext?.let(ShareShortcut::publish)
    }

    Function("openClipboard") {
      activity.startActivity(Intent(activity, ClipboardActivity::class.java))
    }

    Function("addTile") {
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
        activity.getSystemService(StatusBarManager::class.java).requestAddTileService(
          ComponentName(activity, ClipboardTileService::class.java),
          activity.getString(R.string.tile_label),
          Icon.createWithResource(activity, R.drawable.feridinha_tile),
          activity.mainExecutor
        ) {}
      }
    }
  }
}
