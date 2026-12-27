package com.feridinha.sharesheet

import android.app.Activity
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.browser.auth.AuthTabIntent
import com.margelo.nitro.core.Promise

private const val REDIRECT_SCHEME = "com.feridinha.login"

class LoginActivity : ComponentActivity() {
  private var login: Login? = null
  private val browser = AuthTabIntent.registerActivityResultLauncher(this) { result ->
    window.decorView.post { close(result.resultUri) }
  }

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
      pending?.answer?.resolve(result?.toString())
      pending = null
    }
    finish()
  }

  private class Login(val url: Uri) {
    val answer = Promise<String?>()
  }

  companion object {
    private var pending: Login? = null

    fun start(activity: Activity, url: String): Promise<String?> {
      if (pending != null) return Promise.resolved(null)
      val login = Login(Uri.parse(url))
      pending = login
      activity.startActivity(Intent(activity, LoginActivity::class.java))
      return login.answer
    }
  }
}
