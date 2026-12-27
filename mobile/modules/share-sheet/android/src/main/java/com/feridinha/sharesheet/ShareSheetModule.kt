package com.feridinha.sharesheet

import android.app.StatusBarManager
import android.content.ComponentName
import android.content.Intent
import android.graphics.drawable.Icon
import android.os.Build
import expo.modules.kotlin.Promise
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.functions.Coroutine
import expo.modules.kotlin.functions.Coroutine
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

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

    Function("openSheet") { sharedText: String ->
      activity.startActivity(
        Intent(activity, ShareActivity::class.java).putExtra(Intent.EXTRA_TEXT, sharedText)
      )
    }

    Function("openApp") {
      (activity as? ShareActivity)?.closesWhenHidden = true
      activity.startActivity(activity.packageManager.getLaunchIntentForPackage(activity.packageName))
    }

    Function("copyFile") { uri: String ->
      CopiedFileProvider.copy(activity, uri)
    }

    AsyncFunction("readVideoFrame") Coroutine { source: String, name: String ->
      withContext(Dispatchers.IO) {
        VideoFrame.read(appContext.reactContext ?: throw Exceptions.ReactContextLost(), source, name)
      }
    }

    AsyncFunction("openLogin") { url: String, promise: Promise ->
      LoginActivity.start(activity, url, promise)
    }

    AsyncFunction("openGoogleLogin") Coroutine { clientId: String, nonce: String ->
      GoogleLogin.requestToken(activity, clientId, nonce)
    }

    AsyncFunction("openDiscordLogin") { url: String, promise: Promise ->
      DiscordLoginActivity.start(activity, url, promise)
    }

    OnActivityEntersForeground {
      DiscordLoginActivity.close(null)
    }

    View(RevealView::class) {
      Prop("isRevealed") { view: RevealView, isRevealed: Boolean -> view.isRevealed = isRevealed }
      Prop("originX") { view: RevealView, originX: Float -> view.originX = originX }
      Prop("originY") { view: RevealView, originY: Float -> view.originY = originY }
      OnViewDidUpdateProps { view: RevealView -> view.update() }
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
