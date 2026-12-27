package com.margelo.nitro.app.device

import android.security.keystore.KeyGenParameterSpec
import android.security.keystore.KeyProperties
import android.util.AtomicFile
import java.io.File
import java.security.KeyStore
import javax.crypto.Cipher
import javax.crypto.KeyGenerator
import javax.crypto.SecretKey
import javax.crypto.spec.GCMParameterSpec

internal const val KEYSTORE = "AndroidKeyStore"
internal const val TRANSFORMATION = "AES/GCM/NoPadding"
private const val KEY_ALIAS = "feridinha-vault"
private const val IV_LENGTH = 12
private const val TAG_BITS = 128
private const val MOVED_SUFFIX = ".moved"

class HybridVault : HybridVaultSpec() {
  companion object : HybridVaultSpec.Companion {
    private val folder by lazy { File(applicationContext.filesDir, "vault").apply { mkdirs() } }
    private val legacy by lazy { LegacySecureStore(applicationContext) }

    private fun fileOf(key: String) = File(folder, key)
    private fun isMoved(key: String) = File(folder, key + MOVED_SUFFIX).exists()

    override fun has(key: String): Boolean = fileOf(key).exists() || (!isMoved(key) && legacy.has(key))

    override fun read(key: String): String? {
      val file = fileOf(key)
      if (file.exists()) return runCatching { decrypt(AtomicFile(file).readFully()) }.getOrNull()
      if (isMoved(key)) return null
      return runCatching { legacy.read(key) }.getOrNull()?.also { write(key, it) }
    }

    override fun write(key: String, value: String) {
      val file = AtomicFile(fileOf(key))
      val stream = file.startWrite()
      try {
        stream.write(encrypt(value))
        file.finishWrite(stream)
      } catch (error: Exception) {
        file.failWrite(stream)
        throw error
      }
      forgetLegacy(key)
    }

    override fun remove(key: String) {
      forgetLegacy(key)
      AtomicFile(fileOf(key)).delete()
    }

    private fun forgetLegacy(key: String) {
      if (isMoved(key)) return
      File(folder, key + MOVED_SUFFIX).createNewFile()
      legacy.remove(key)
    }

    private fun encrypt(value: String): ByteArray {
      val cipher = Cipher.getInstance(TRANSFORMATION)
      cipher.init(Cipher.ENCRYPT_MODE, getSecret())
      return cipher.iv + cipher.doFinal(value.toByteArray())
    }

    private fun decrypt(bytes: ByteArray): String {
      val cipher = Cipher.getInstance(TRANSFORMATION)
      cipher.init(Cipher.DECRYPT_MODE, getSecret(), GCMParameterSpec(TAG_BITS, bytes, 0, IV_LENGTH))
      return cipher.doFinal(bytes, IV_LENGTH, bytes.size - IV_LENGTH).decodeToString()
    }

    private fun getSecret(): SecretKey {
      val store = KeyStore.getInstance(KEYSTORE).apply { load(null) }
      return store.getKey(KEY_ALIAS, null) as? SecretKey ?: createSecret()
    }

    private fun createSecret(): SecretKey {
      val purposes = KeyProperties.PURPOSE_ENCRYPT or KeyProperties.PURPOSE_DECRYPT
      val spec = KeyGenParameterSpec.Builder(KEY_ALIAS, purposes)
        .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
        .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
        .setKeySize(256)
        .build()
      return KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, KEYSTORE).run {
        init(spec)
        generateKey()
      }
    }
  }
}
