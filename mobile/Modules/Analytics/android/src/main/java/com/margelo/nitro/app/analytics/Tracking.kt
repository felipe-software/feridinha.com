package com.margelo.nitro.app.analytics

import android.app.Application
import android.content.pm.ApplicationInfo
import com.margelo.nitroui.runtime.NitroActivity
import com.margelo.nitroui.runtime.OTABundleDescriptor
import com.margelo.nitroui.runtime.OTABundleProvider
import com.posthog.PostHog
import com.posthog.PostHogExperimental
import com.posthog.android.PostHogAndroid
import com.posthog.android.PostHogAndroidConfig

private const val PROJECT_TOKEN = "phc_9QmZ8PRJ88AYMb9FzCW98WFai7wAgapma8M8Q6OCxzq"
private const val HOST = "https://feridinha.com/faro"
private const val NETWORK_ERROR = "net::ERR_"

object Tracking : OTABundleProvider {
  private val reportedErrors = mutableSetOf<String>()

  fun start(application: Application, isShareProcess: Boolean) {
    Identity.open(application)
    val isDebuggable = application.applicationInfo.flags and ApplicationInfo.FLAG_DEBUGGABLE != 0
    if (isDebuggable) return
    PostHogAndroid.setup(application, createConfig(isShareProcess))
    Identity.sync()
    application.registerActivityLifecycleCallbacks(ReplayLayout)
    NitroActivity.otaBundleProvider = this
  }

  override fun resolveBundle(embeddedAssetName: String): OTABundleDescriptor? = null

  override fun reportUncaughtError(source: String, message: String) {
    if (NETWORK_ERROR in message || !reportedErrors.add(message)) return
    val exception = ScriptError.parse(message).toException()
    val properties = mapOf(
      "\$exception_list" to listOf(exception),
      "\$exception_level" to "error",
      "error_source" to source,
    )
    PostHog.capture("\$exception", properties = properties)
  }

  internal fun captureTap(label: String?) {
    val text = label?.let { """text="${it.replace("\"", "\\\"")}"""" }.orEmpty()
    val properties = mapOf(
      "\$event_type" to "touch",
      "\$elements_chain" to """button:${text}nth-child="1"nth-of-type="1"""",
    )
    PostHog.capture("\$autocapture", properties = properties)
  }

  @OptIn(PostHogExperimental::class)
  private fun createConfig(isShareProcess: Boolean) =
    PostHogAndroidConfig(PROJECT_TOKEN, HOST).apply {
      getAnonymousId = Identity::getAnonymousId
      captureApplicationLifecycleEvents = !isShareProcess
      captureDeepLinks = false
      captureScreenViews = false
      captureRageClicks = true
      captureDeadClicks = true
      surveys = false
      sessionReplay = true
      sessionReplayConfig.captureLogcat = false
      sessionReplayConfig.verifyScreenshotMaskAlignment = true
      errorTrackingConfig.autoCapture = true
      errorTrackingConfig.captureNativeCrashes = true
      errorTrackingConfig.captureLowMemoryKills = true
    }
}
