package com.feridinha.app

import android.os.Handler
import android.os.Looper
import android.os.Process
import android.os.SystemClock
import android.view.Choreographer
import com.posthog.PostHog

private const val COLD_LIMIT_MS = 30_000L

internal class LaunchTimer {
  private var isFirstLaunch = true
  private var scriptStart = 0L

  fun startScript() {
    scriptStart = SystemClock.uptimeMillis()
  }

  fun finishScript() {
    val scriptDuration = SystemClock.uptimeMillis() - scriptStart
    val processStart = Process.getStartUptimeMillis()
    val isCold = isFirstLaunch && scriptStart - processStart < COLD_LIMIT_MS
    val launchStart = if (isCold) processStart else scriptStart
    isFirstLaunch = false
    runAfterNextFrame {
      val properties = mapOf(
        "launch_type" to if (isCold) "cold" else "warm",
        "duration_ms" to SystemClock.uptimeMillis() - launchStart,
        "javascript_ms" to scriptDuration,
      )
      PostHog.capture("app_launch", properties = properties)
    }
  }

  private fun runAfterNextFrame(action: () -> Unit) =
    Choreographer.getInstance().postFrameCallback { Handler(Looper.getMainLooper()).post(action) }
}
