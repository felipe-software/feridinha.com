package com.margelo.nitro.app.device

import android.app.Activity
import android.content.Context
import android.content.Intent
import android.os.Bundle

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
    val sharedText = if (intent.action == Intent.ACTION_SEND) intent.getStringExtra(Intent.EXTRA_TEXT).orEmpty() else null
    current = Launch((++count).toDouble(), isShare, sharedText, loginLink)
    onLaunch?.invoke()
  }

  fun clipboardIntent(context: Context): Intent =
    Intent().setClassName(context, SHARE_ACTIVITY).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)

  internal fun sheetIntent(context: Context, link: String): Intent =
    clipboardIntent(context).setAction(Intent.ACTION_SEND).putExtra(Intent.EXTRA_TEXT, link)

  internal fun appIntent(context: Context, loginLink: String?): Intent =
    checkNotNull(context.packageManager.getLaunchIntentForPackage(context.packageName))
      .putExtra(EXTRA_LOGIN_LINK, loginLink)
}
