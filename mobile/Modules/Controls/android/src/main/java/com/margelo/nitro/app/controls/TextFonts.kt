package com.margelo.nitro.app.controls

import android.graphics.Typeface
import android.os.Build
import com.margelo.nitro.renderer.AndroidHost

internal object TextFonts {
  private val inter = mapOf(600 to "SemiBold", 700 to "Bold", 800 to "ExtraBold")
  private val loaded = HashMap<Pair<TextFamily, Int>, Typeface>()

  fun find(family: TextFamily, weight: Int): Typeface = loaded.getOrPut(family to weight) {
    if (family == TextFamily.INTER) {
      val name = requireNotNull(inter[weight]) { "Inter has no weight $weight" }
      Typeface.createFromAsset(AndroidHost.context.applicationContext.assets, "fonts/Inter_$weight$name.ttf")
    } else if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
      Typeface.create(Typeface.DEFAULT, weight, false)
    } else {
      Typeface.defaultFromStyle(if (weight >= 600) Typeface.BOLD else Typeface.NORMAL)
    }
  }
}
