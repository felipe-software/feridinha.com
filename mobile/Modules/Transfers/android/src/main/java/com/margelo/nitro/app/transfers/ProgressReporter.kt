package com.margelo.nitro.app.transfers

import com.margelo.nitro.core.Callback
import com.margelo.nitro.core.callAndForget

private const val STEPS = 100

internal class ProgressReporter(private val listener: Callback<(Double) -> Unit>) {
  private var lastStep = 0

  fun report(done: Long, total: Long) {
    if (total <= 0) return
    val step = (done * STEPS / total).toInt().coerceIn(0, STEPS)
    if (step == lastStep) return
    lastStep = step
    listener.callAndForget(step.toDouble() / STEPS)
  }
}
