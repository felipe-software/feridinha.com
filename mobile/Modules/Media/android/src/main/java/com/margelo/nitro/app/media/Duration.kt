package com.margelo.nitro.app.media

import java.util.Locale
import kotlin.math.roundToLong

internal fun formatDuration(duration: Long): String {
  val seconds = (duration / 1000.0).roundToLong()
  return String.format(Locale.ROOT, "%d:%02d", seconds / 60, seconds % 60)
}
