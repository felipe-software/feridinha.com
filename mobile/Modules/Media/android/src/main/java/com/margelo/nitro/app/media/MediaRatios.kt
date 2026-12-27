package com.margelo.nitro.app.media

internal object MediaRatios {
  private val ratios = HashMap<String, Float>()

  fun of(name: String): Float? = ratios[name]

  fun keep(name: String, width: Int, height: Int) {
    if (width > 0 && height > 0) ratios.getOrPut(name) { width / height.toFloat() }
  }
}
