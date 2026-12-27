package com.margelo.nitro.app.analytics

import android.content.Context
import com.posthog.PostHog
import java.io.File
import java.util.UUID

internal object Identity {
  private lateinit var userFile: File
  private lateinit var anonymousFile: File

  fun open(context: Context) {
    userFile = File(context.filesDir, "analytics-user")
    anonymousFile = File(context.filesDir, "analytics-anonymous")
  }

  fun getAnonymousId(suggested: UUID): UUID {
    read(anonymousFile)?.let { return UUID.fromString(it) }
    anonymousFile.writeText(suggested.toString())
    return suggested
  }

  fun setUser(id: String?) {
    if (id == null) userFile.delete() else if (id != read(userFile)) userFile.writeText(id)
    sync()
  }

  fun sync() {
    val user = read(userFile)
    val shown = PostHog.distinctId()
    if (shown == (user ?: read(anonymousFile))) return
    val wasIdentified = shown != PostHog.getAnonymousId()
    if (user == null || wasIdentified) PostHog.reset()
    if (user == null) return
    PostHog.identify(user)
    anonymousFile.delete()
  }

  private fun read(file: File): String? = if (file.exists()) file.readText().ifEmpty { null } else null
}
