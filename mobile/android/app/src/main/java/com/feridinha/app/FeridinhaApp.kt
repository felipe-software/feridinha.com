package com.feridinha.app

import android.app.Application
import android.content.pm.ApplicationInfo
import android.os.Build
import com.margelo.nitroui.runtime.NitroActivity
import com.margelo.nitroui.runtime.OTABundleDescriptor
import com.margelo.nitroui.runtime.OTABundleProvider
import com.posthog.PostHog
import com.posthog.android.PostHogAndroid
import com.posthog.android.PostHogAndroidConfig
import java.io.File

internal const val SESSION_REPLAY = false
private const val SHARE_PROCESS = ":share"
private const val POSTHOG_TOKEN = "phc_9QmZ8PRJ88AYMb9FzCW98WFai7wAgapma8M8Q6OCxzq"
private const val POSTHOG_HOST = "https://feridinha.com/faro"
private const val NETWORK_ERROR = "net::ERR_"

class FeridinhaApp : Application(), OTABundleProvider {
  private val isShareProcess by lazy { readProcessName().endsWith(SHARE_PROCESS) }
  private val launchTimer = LaunchTimer()

  override fun onCreate() {
    super.onCreate()
    val isDebuggable = applicationInfo.flags and ApplicationInfo.FLAG_DEBUGGABLE != 0
    if (isDebuggable) return
    val config = PostHogAndroidConfig(POSTHOG_TOKEN, POSTHOG_HOST).apply {
      captureApplicationLifecycleEvents = !isShareProcess
      captureDeepLinks = false
      surveys = false
      sessionReplay = SESSION_REPLAY
      sessionReplayConfig.captureLogcat = false
      sessionReplayConfig.verifyScreenshotMaskAlignment = true
      errorTrackingConfig.autoCapture = true
      errorTrackingConfig.captureNativeCrashes = true
      errorTrackingConfig.captureLowMemoryKills = true
    }
    PostHogAndroid.setup(this, config)
    NitroActivity.otaBundleProvider = this
  }

  override fun resolveBundle(embeddedAssetName: String): OTABundleDescriptor? {
    launchTimer.startScript()
    return null
  }

  override fun notifyForegroundLaunch(bundle: OTABundleDescriptor) = launchTimer.finishScript()

  override fun reportUncaughtError(source: String, message: String) {
    if (NETWORK_ERROR in message) return
    PostHog.captureException(RuntimeException(message).apply { stackTrace = emptyArray() })
  }

  override fun getCacheDir(): File {
    val shared = super.getCacheDir()
    return if (isShareProcess) File(shared, "share").apply { mkdirs() } else shared
  }

  private fun readProcessName(): String =
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) getProcessName()
    else File("/proc/self/cmdline").readText().trim { it <= ' ' || it == '\u0000' }
}
