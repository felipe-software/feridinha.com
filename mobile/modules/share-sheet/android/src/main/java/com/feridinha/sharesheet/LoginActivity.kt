package com.feridinha.sharesheet

import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.browser.auth.AuthTabIntent
import expo.modules.kotlin.Promise

private const val REDIRECT_SCHEME = "com.feridinha.login"

class LoginActivity : ComponentActivity() {
  private var login: Login? = null
  private val browser = AuthTabIntent.registerActivityResultLauncher(this) { close(it.resultUri) }

  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    val login = pending ?: return finish()
    this.login = login
    if (savedInstanceState == null) {
      AuthTabIntent.Builder().build().launch(browser, login.url, REDIRECT_SCHEME)
    }
  }

  override fun onNewIntent(intent: Intent) {
    super.onNewIntent(intent)
    close(intent.data)
  }

  override fun onDestroy() {
    super.onDestroy()
    if (isFinishing) close(null)
  }

  private fun close(result: Uri?) {
    if (pending === login) {
      pending?.promise?.resolve(result?.toString())
      pending = null
    }
    finish()
  }

  private class Login(val url: Uri, val promise: Promise)

  companion object {
    private var pending: Login? = null

    fun start(context: Context, url: String, promise: Promise) {
      if (pending != null) return promise.resolve(null)
      pending = Login(Uri.parse(url), promise)
      context.startActivity(Intent(context, LoginActivity::class.java))
    }
  }
}
