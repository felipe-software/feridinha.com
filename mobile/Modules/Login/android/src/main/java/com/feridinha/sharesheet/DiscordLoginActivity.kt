package com.feridinha.sharesheet

import android.app.Activity
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import androidx.fragment.app.FragmentActivity
import androidx.lifecycle.DefaultLifecycleObserver
import androidx.lifecycle.LifecycleOwner
import com.margelo.nitro.core.Promise

private const val DISCORD_PACKAGE = "com.discord"

class DiscordLoginActivity : Activity() {
  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    close(intent.data)
    finish()
  }

  private class ReturnObserver : DefaultLifecycleObserver {
    private var hasLeft = false

    override fun onStop(owner: LifecycleOwner) {
      hasLeft = true
    }

    override fun onResume(owner: LifecycleOwner) {
      if (!hasLeft) return
      owner.lifecycle.removeObserver(this)
      close(null)
    }
  }

  companion object {
    private var pending: Promise<String?>? = null

    fun start(activity: FragmentActivity, url: String): Promise<String?> {
      activity.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(url)).setPackage(DISCORD_PACKAGE))
      close(null)
      activity.lifecycle.addObserver(ReturnObserver())
      return Promise<String?>().also { pending = it }
    }

    private fun close(result: Uri?) {
      pending?.resolve(result?.toString())
      pending = null
    }
  }
}
