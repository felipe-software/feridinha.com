package com.feridinha.app

import android.os.Handler
import android.os.Looper
import android.view.FrameMetrics
import androidx.appcompat.app.AppCompatActivity
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import com.posthog.PostHog
import java.util.concurrent.TimeUnit

private const val SLOW_FRAME_MS = 17
private const val FROZEN_FRAME_MS = 700

fun AppCompatActivity.trackFrames() {
  var total = 0
  var slow = 0
  var frozen = 0
  window.addOnFrameMetricsAvailableListener({ _, metrics, _ ->
    val isFirstDraw = metrics.getMetric(FrameMetrics.FIRST_DRAW_FRAME) == 1L
    if (isFirstDraw) return@addOnFrameMetricsAvailableListener
    val duration = TimeUnit.NANOSECONDS.toMillis(metrics.getMetric(FrameMetrics.TOTAL_DURATION))
    total++
    if (duration >= SLOW_FRAME_MS) slow++
    if (duration >= FROZEN_FRAME_MS) frozen++
  }, Handler(Looper.getMainLooper()))
  lifecycle.addObserver(LifecycleEventObserver { _, event ->
    if (event != Lifecycle.Event.ON_STOP || total == 0) return@LifecycleEventObserver
    PostHog.capture("app_frames", properties = mapOf("total" to total, "slow" to slow, "frozen" to frozen))
    total = 0
    slow = 0
    frozen = 0
  })
}
