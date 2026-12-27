package com.margelo.nitro.app.device

import android.app.StatusBarManager
import android.content.ClipData
import android.content.ClipboardManager
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.graphics.drawable.Icon
import android.net.Uri
import android.os.Build
import android.provider.Settings
import android.util.Base64
import android.widget.Toast
import com.margelo.nitro.core.Callback
import com.margelo.nitro.core.callAndForget
import com.margelo.nitro.renderer.AndroidHost
import java.security.MessageDigest
import java.util.Locale
import java.util.UUID

private const val TILE_SERVICE = "com.feridinha.sharesheet.ClipboardTileService"

class HybridDevice : HybridDeviceSpec() {
  companion object : HybridDeviceSpec.Companion {
    private val activity get() = AndroidHost.activity
    private val clipboard get() = activity.getSystemService(ClipboardManager::class.java)

    override val languageTag: String get() = Locale.getDefault().toLanguageTag()
    override val manufacturer: String get() = Build.MANUFACTURER
    override val canAddTile: Boolean get() = Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU
    override val isMotionReduced: Boolean
      get() = Settings.Global.getFloat(activity.contentResolver, Settings.Global.ANIMATOR_DURATION_SCALE, 1f) == 0f

    override fun getLaunch(): Launch? = Launches.current

    override fun setOnLaunch(listener: Callback<() -> Unit>) {
      Launches.onLaunch = { listener.callAndForget() }
    }

    override fun setOnBack(listener: Callback<() -> Unit>?) {
      BackHandler.onBack = listener?.let { { it.callAndForget() } }
    }

    override fun leave() {
      activity.moveTaskToBack(true)
    }

    override fun openClipboardSheet() = activity.startActivity(Launches.clipboardIntent(activity))

    override fun openSheet(link: String) = activity.startActivity(Launches.sheetIntent(activity, link))

    override fun openApp(loginLink: String?) = activity.startActivity(Launches.appIntent(activity, loginLink))

    override fun addTile() {
      if (Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU) return
      val tile = ComponentName(activity.packageName, TILE_SERVICE)
      val service = activity.packageManager.getServiceInfo(tile, 0)
      activity.getSystemService(StatusBarManager::class.java).requestAddTileService(
        tile,
        service.loadLabel(activity.packageManager),
        Icon.createWithResource(activity, service.icon),
        activity.mainExecutor,
      ) {}
    }

    override fun showToast(message: String) = Toast.makeText(activity, message, Toast.LENGTH_SHORT).show()

    override fun openUrl(url: String) = activity.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(url)))

    override fun shareText(text: String) {
      val intent = Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, text)
      activity.startActivity(Intent.createChooser(intent, null))
    }

    override fun readClipboard(): String =
      clipboard.primaryClip?.takeIf { it.itemCount > 0 }?.getItemAt(0)?.coerceToText(activity)?.toString().orEmpty()

    override fun copyText(text: String) = clipboard.setPrimaryClip(ClipData.newPlainText(null, text))

    override fun randomUUID(): String = UUID.randomUUID().toString()

    override fun sha256(text: String, encoding: DigestEncoding): String {
      val digest = MessageDigest.getInstance("SHA-256").digest(text.toByteArray())
      return when (encoding) {
        DigestEncoding.HEX -> digest.joinToString("") { "%02x".format(it) }
        DigestEncoding.BASE64URL -> Base64.encodeToString(digest, Base64.URL_SAFE or Base64.NO_PADDING or Base64.NO_WRAP)
      }
    }
  }
}

internal val applicationContext: Context get() = AndroidHost.context.applicationContext
