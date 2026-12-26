package com.feridinha.sharesheet

import android.content.Context
import androidx.core.content.pm.ShortcutInfoCompat
import androidx.core.content.pm.ShortcutManagerCompat
import androidx.core.graphics.drawable.IconCompat

object ShareShortcut {
  private const val ID = "save"
  private const val CATEGORY = "com.feridinha.category.SAVE"

  fun publish(context: Context) {
    val launchIntent = context.packageManager.getLaunchIntentForPackage(context.packageName) ?: return
    val shortcut = ShortcutInfoCompat.Builder(context, ID)
      .setShortLabel(context.getString(R.string.shortcut_label))
      .setIcon(IconCompat.createWithResource(context, context.applicationInfo.icon))
      .setCategories(setOf(CATEGORY))
      .setLongLived(true)
      .setIntent(launchIntent)
      .build()
    ShortcutManagerCompat.pushDynamicShortcut(context, shortcut)
  }
}
