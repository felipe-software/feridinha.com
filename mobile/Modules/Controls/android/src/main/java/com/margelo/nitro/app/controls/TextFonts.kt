package com.margelo.nitro.app.controls

import android.graphics.Typeface
import com.margelo.nitro.renderer.AndroidHost

internal object TextFonts {
  private val inter = mapOf(600 to "inter_semibold", 700 to "inter_bold", 800 to "inter_extrabold")
  private val loaded = HashMap<Int, Typeface>()

  fun find(weight: Int): Typeface = loaded.getOrPut(weight) {
    val name = requireNotNull(inter[weight]) { "Inter has no weight $weight" }
    val context = AndroidHost.context
    context.resources.getFont(context.resources.getIdentifier(name, "font", context.packageName))
  }
}
