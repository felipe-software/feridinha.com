package com.margelo.nitro.app.login

import com.feridinha.sharesheet.DiscordLoginActivity
import com.feridinha.sharesheet.LoginActivity
import com.margelo.nitro.core.Promise
import com.margelo.nitro.renderer.AndroidHost
import kotlinx.coroutines.MainScope

class HybridLogin : HybridLoginSpec() {
  companion object : HybridLoginSpec.Companion {
    private val scope = MainScope()

    override fun openBrowser(url: String): Promise<String?> = LoginActivity.start(AndroidHost.activity, url)

    override fun openDiscord(url: String): Promise<String?> = DiscordLoginActivity.start(AndroidHost.activity, url)

    override fun requestGoogleToken(clientId: String, nonce: String): Promise<String?> =
      Promise.async(scope) { GoogleLogin.requestToken(AndroidHost.activity, clientId, nonce) }
  }
}
