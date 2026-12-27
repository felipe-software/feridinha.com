package com.margelo.nitro.app.device

import android.content.Context
import android.util.Base64
import java.io.File
import java.security.KeyStore
import javax.crypto.Cipher
import javax.crypto.spec.GCMParameterSpec
import org.json.JSONObject

private const val PREFERENCES = "SecureStore"
private const val KEY_SERVICE = "key_v1"
private const val KEY_ALIAS = "AES/GCM/NoPadding:$KEY_SERVICE:keystoreUnauthenticated"

internal class LegacySecureStore(private val context: Context) {
  private val file = File(context.dataDir, "shared_prefs/$PREFERENCES.xml")
  private val preferences by lazy { context.getSharedPreferences(PREFERENCES, Context.MODE_PRIVATE) }

  fun has(key: String) = file.exists() && preferences.contains("$KEY_SERVICE-$key")

  fun read(key: String): String? {
    if (!has(key)) return null
    val item = JSONObject(preferences.getString("$KEY_SERVICE-$key", null) ?: return null)
    val secret = KeyStore.getInstance(KEYSTORE).apply { load(null) }.getKey(KEY_ALIAS, null) ?: return null
    val iv = Base64.decode(item.getString("iv"), Base64.DEFAULT)
    val cipher = Cipher.getInstance(TRANSFORMATION)
    cipher.init(Cipher.DECRYPT_MODE, secret, GCMParameterSpec(item.getInt("tlen"), iv))
    return cipher.doFinal(Base64.decode(item.getString("ct"), Base64.DEFAULT)).decodeToString()
  }

  fun remove(key: String) {
    if (has(key)) preferences.edit().remove("$KEY_SERVICE-$key").commit()
  }
}
