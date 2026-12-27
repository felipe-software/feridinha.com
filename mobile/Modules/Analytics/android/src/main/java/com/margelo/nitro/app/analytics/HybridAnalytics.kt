package com.margelo.nitro.app.analytics

import com.posthog.PostHog

class HybridAnalytics : HybridAnalyticsSpec() {
  companion object : HybridAnalyticsSpec.Companion {
    override fun setUser(id: String?) = Identity.setUser(id)

    override fun showScreen(name: String) {
      Identity.sync()
      PostHog.screen(name)
    }

    override fun capture(event: String, properties: Map<String, String>) = PostHog.capture(event, properties = properties)
  }
}
