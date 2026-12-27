package com.margelo.nitro.app.transfers

import androidx.activity.result.ActivityResultLauncher
import androidx.activity.result.contract.ActivityResultContract
import com.margelo.nitro.renderer.AndroidHost
import kotlin.coroutines.resume
import kotlinx.coroutines.suspendCancellableCoroutine

internal object ActivityResults {
  private var count = 0

  suspend fun <Input, Output> request(contract: ActivityResultContract<Input, Output>, input: Input): Output =
    suspendCancellableCoroutine { continuation ->
      var launcher: ActivityResultLauncher<Input>? = null
      val registry = AndroidHost.activity.activityResultRegistry
      launcher = registry.register("feridinha-${count++}", contract) {
        launcher?.unregister()
        continuation.resume(it)
      }
      launcher.launch(input)
    }
}
