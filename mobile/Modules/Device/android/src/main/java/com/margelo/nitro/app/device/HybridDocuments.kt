package com.margelo.nitro.app.device

import android.util.AtomicFile
import java.io.File
import java.io.FileNotFoundException
import java.util.concurrent.Executors

class HybridDocuments : HybridDocumentsSpec() {
  companion object : HybridDocumentsSpec.Companion {
    private val writer = Executors.newSingleThreadExecutor()

    private fun fileOf(name: String) = File(applicationContext.filesDir, name)

    override fun read(name: String): String? =
      try {
        AtomicFile(fileOf(name)).readFully().decodeToString()
      } catch (_: FileNotFoundException) {
        null
      }

    override fun write(name: String, text: String) {
      val file = AtomicFile(fileOf(name))
      writer.execute {
        val stream = file.startWrite()
        try {
          stream.write(text.toByteArray())
          file.finishWrite(stream)
        } catch (_: Exception) {
          file.failWrite(stream)
        }
      }
    }

    override fun remove(name: String): Boolean {
      val file = fileOf(name)
      val isFound = file.exists()
      writer.execute { AtomicFile(file).delete() }
      return isFound
    }

    override fun getVersion(name: String): Double = fileOf(name).lastModified().toDouble()
  }
}
