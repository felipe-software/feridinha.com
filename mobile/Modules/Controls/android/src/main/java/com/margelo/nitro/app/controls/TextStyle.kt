package com.margelo.nitro.app.controls

internal data class TextStyle(
  val text: String = "",
  val family: TextFamily = TextFamily.INTER,
  val weight: Int = 600,
  val fontSize: Float = 16f,
  val lineHeight: Float? = null,
  val tracking: Float = 0f,
  val maxScale: Float = 0f,
  val lines: Int = Int.MAX_VALUE,
  val ellipsis: TextEllipsis = TextEllipsis.TAIL,
  val isCentered: Boolean = false,
  val isBalanced: Boolean = false,
)
