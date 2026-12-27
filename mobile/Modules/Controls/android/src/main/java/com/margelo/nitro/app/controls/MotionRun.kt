package com.margelo.nitro.app.controls

import com.margelo.nitro.core.Callback
import com.margelo.nitro.core.ErrorSource
import com.margelo.nitro.core.callOnUI

internal class MotionRun(private var remaining: Int, private val onEnd: Callback<() -> Unit>?) {
  fun finishOne() {
    remaining -= 1
    if (remaining == 0) onEnd?.callOnUI(ErrorSource.UI_CALLBACK)
  }
}
