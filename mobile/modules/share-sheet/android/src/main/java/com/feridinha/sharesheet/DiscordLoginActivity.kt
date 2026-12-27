package com.feridinha.sharesheet

import android.app.Activity
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import expo.modules.kotlin.Promise

private const val DISCORD_PACKAGE = "com.discord"

class DiscordLoginActivity : Activity() {
  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    close(intent.data)
    finish()
  }

  companion object {
    private var pending: Promise? = null

    fun start(context: Context, url: String, promise: Promise) {
      context.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(url)).setPackage(DISCORD_PACKAGE))
      close(null)
      pending = promise
    }

    fun close(result: Uri?) {
      pending?.resolve(result?.toString())
      pending = null
    }
  }
}
