package com.feridinha.videoframe

import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.functions.Coroutine
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

class VideoFrameModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("VideoFrame")

    AsyncFunction("read") Coroutine { source: String, name: String ->
      withContext(Dispatchers.IO) {
        VideoFrame.read(appContext.reactContext ?: throw Exceptions.ReactContextLost(), source, name)
      }
    }
  }
}
