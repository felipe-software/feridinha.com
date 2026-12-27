package com.margelo.nitro.app.analytics

private const val STACK_SEPARATOR = "\n\n"
private val ERROR_TYPE = Regex("""^(\w*Error)\b""")
private val STACK_FRAME = Regex("""^\s*at (.+?) \((?:address at )?(.+):(\d+):(\d+)\)$""")

internal class ScriptError private constructor(
  private val type: String,
  private val message: String,
  private val frames: List<Map<String, Any>>,
) {
  fun toException(): Map<String, Any> =
    mapOf("type" to type, "value" to message, "stacktrace" to mapOf("type" to "raw", "frames" to frames))

  companion object {
    fun parse(text: String): ScriptError {
      val message = text.substringBeforeLast(STACK_SEPARATOR)
      val stack = text.substringAfterLast(STACK_SEPARATOR, "")
      val type = ERROR_TYPE.find(stack)?.value ?: "Error"
      return ScriptError(type, message, stack.lines().mapNotNull(::parseFrame).reversed())
    }

    private fun parseFrame(line: String): Map<String, Any>? {
      val (function, file, row, column) = STACK_FRAME.find(line)?.destructured ?: return null
      return mapOf(
        "platform" to "hermes",
        "function" to function,
        "filename" to file,
        "lineno" to row.toInt(),
        "colno" to column.toInt(),
        "in_app" to true,
      )
    }
  }
}
