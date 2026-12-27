package com.feridinha.sharesheet

import android.content.Context
import androidx.core.content.pm.ShortcutInfoCompat
import androidx.core.content.pm.ShortcutManagerCompat
import androidx.core.graphics.drawable.IconCompat
import com.feridinha.app.R
import java.util.concurrent.Executors

object ShareShortcut {
  private const val ID = "save"
  private const val CATEGORY = "com.feridinha.category.SAVE"

  private val worker = Executors.newSingleThreadExecutor()

  fun publish(context: Context) = worker.execute {
    val launchIntent = context.packageManager.getLaunchIntentForPackage(context.packageName) ?: return@execute
    val shortcut = ShortcutInfoCompat.Builder(context, ID)
      .setShortLabel(context.getString(R.string.shortcut_label))
      .setIcon(IconCompat.createWithResource(context, R.mipmap.ic_launcher))
      .setCategories(setOf(CATEGORY))
      .setLongLived(true)
      .setIntent(launchIntent)
      .build()
    ShortcutManagerCompat.pushDynamicShortcut(context, shortcut)
  }
}
