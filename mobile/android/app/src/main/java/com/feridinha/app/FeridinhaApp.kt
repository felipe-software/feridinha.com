package com.feridinha.app

import android.app.Application
import android.os.Build
import java.io.File

private const val SHARE_PROCESS = ":share"

class FeridinhaApp : Application() {
  private val isShareProcess by lazy { readProcessName().endsWith(SHARE_PROCESS) }

  override fun getCacheDir(): File {
    val shared = super.getCacheDir()
    return if (isShareProcess) File(shared, "share").apply { mkdirs() } else shared
  }

  private fun readProcessName(): String =
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) getProcessName()
    else File("/proc/self/cmdline").readText().trim { it <= ' ' || it == '\u0000' }
}
