package com.margelo.nitro.app.controls

import android.view.View
import android.view.ViewGroup
import android.view.inputmethod.InputMethodManager
import androidx.core.view.descendants
import com.margelo.nitro.core.Callback
import com.margelo.nitro.core.ErrorSource
import com.margelo.nitro.core.callOnUI
import com.margelo.nitro.renderer.HybridViewSpec
import com.margelo.nitro.renderer.ViewState

class HybridSheetKeyboard : HybridSheetKeyboardSpec() {
  companion object : HybridSheetKeyboardSpec.Companion {
    override fun open(view: HybridViewSpec, onReady: Callback<() -> Unit>) {
      val sheet = ViewState.of(view).view
      val field = (sheet as? ViewGroup)?.descendants?.firstOrNull(View::onCheckIsTextEditor)
        ?: return onReady.callOnUI(ErrorSource.UI_CALLBACK)
      KeyboardFollower(sheet) { onReady.callOnUI(ErrorSource.UI_CALLBACK) }.start()
      field.requestFocus()
      field.inputMethods.showSoftInput(field, InputMethodManager.SHOW_IMPLICIT)
    }

    override fun close(view: HybridViewSpec) {
      val field = ViewState.of(view).view.findFocus() ?: return
      field.clearFocus()
      field.inputMethods.hideSoftInputFromWindow(field.windowToken, 0)
    }

    private val View.inputMethods get() = context.getSystemService(InputMethodManager::class.java)
  }
}
