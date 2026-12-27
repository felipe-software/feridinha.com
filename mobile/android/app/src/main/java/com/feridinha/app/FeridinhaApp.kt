package com.feridinha.app

import android.app.Application
import android.content.SharedPreferences
import android.os.Build
import com.margelo.nitro.app.analytics.Tracking
import java.io.File

private const val SHARE_PROCESS = ":share"
private const val ANALYTICS_PREFERENCES = "posthog"

class FeridinhaApp : Application() {
  private val isShareProcess by lazy { readProcessName().endsWith(SHARE_PROCESS) }

  override fun onCreate() {
    super.onCreate()
    Tracking.start(this, isShareProcess)
  }

  override fun getSharedPreferences(name: String, mode: Int): SharedPreferences {
    val isSplit = isShareProcess && name.startsWith(ANALYTICS_PREFERENCES)
    return super.getSharedPreferences(if (isSplit) "$name-share" else name, mode)
  }

  override fun getCacheDir(): File {
    val shared = super.getCacheDir()
    return if (isShareProcess) File(shared, "share").apply { mkdirs() } else shared
  }

  private fun readProcessName(): String =
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) getProcessName()
    else File("/proc/self/cmdline").readText().trim { it <= ' ' || it == '\u0000' }
}
