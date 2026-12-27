package com.margelo.nitro.app.device

import android.app.Activity
import android.content.ContentResolver
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import androidx.core.content.IntentCompat

object Launches {
  private const val SHARE_ACTIVITY = "com.feridinha.sharesheet.ShareActivity"
  private const val EXTRA_LOGIN_LINK = "com.feridinha.extra.LOGIN_LINK"

  internal var current: Launch? = null
    private set
  internal var onLaunch: (() -> Unit)? = null

  private var count = 0

  fun receiveFirst(activity: Activity, savedState: Bundle?) {
    if (savedState == null || current == null) receive(activity.intent)
  }

  fun receive(intent: Intent) {
    val isShare = intent.component?.className == SHARE_ACTIVITY
    val isFromHistory = intent.flags and Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY != 0
    val loginLink = intent.getStringExtra(EXTRA_LOGIN_LINK).takeUnless { isFromHistory }
    val isSend = intent.action == Intent.ACTION_SEND
    val sharedText = if (isSend) intent.getStringExtra(Intent.EXTRA_TEXT).orEmpty() else null
    val sharedFile = if (isSend) findFile(intent, sharedText.orEmpty()) else null
    current = Launch((++count).toDouble(), isShare, sharedText, sharedFile?.toString(), loginLink)
    onLaunch?.invoke()
  }

  private fun findFile(intent: Intent, text: String): Uri? {
    val isPlainText = intent.type == "text/plain" && text.isNotEmpty()
    if (isPlainText) return null
    val file = IntentCompat.getParcelableExtra(intent, Intent.EXTRA_STREAM, Uri::class.java)
    return file?.takeIf { it.scheme == ContentResolver.SCHEME_CONTENT }
  }

  fun clipboardIntent(context: Context): Intent =
    Intent().setClassName(context, SHARE_ACTIVITY).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)

  internal fun sheetIntent(context: Context, link: String): Intent {
    val intent = clipboardIntent(context).setAction(Intent.ACTION_SEND)
    val uri = Uri.parse(link)
    val isFile = uri.scheme == ContentResolver.SCHEME_CONTENT
    return if (isFile) intent.putExtra(Intent.EXTRA_STREAM, uri) else intent.putExtra(Intent.EXTRA_TEXT, link)
  }

  internal fun appIntent(context: Context, loginLink: String?): Intent =
    checkNotNull(context.packageManager.getLaunchIntentForPackage(context.packageName))
      .putExtra(EXTRA_LOGIN_LINK, loginLink)
}
