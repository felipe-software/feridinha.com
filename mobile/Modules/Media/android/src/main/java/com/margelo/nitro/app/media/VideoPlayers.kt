package com.margelo.nitro.app.media

import android.content.Context
import androidx.annotation.OptIn
import androidx.media3.common.MediaItem
import androidx.media3.common.Player
import androidx.media3.common.util.UnstableApi
import androidx.media3.database.StandaloneDatabaseProvider
import androidx.media3.datasource.DefaultDataSource
import androidx.media3.datasource.cache.CacheDataSource
import androidx.media3.datasource.cache.LeastRecentlyUsedCacheEvictor
import androidx.media3.datasource.cache.SimpleCache
import androidx.media3.exoplayer.ExoPlayer
import androidx.media3.exoplayer.source.MediaSource
import androidx.media3.exoplayer.source.ProgressiveMediaSource
import java.io.File

private const val CACHE_SIZE = 200L * 1024 * 1024

@OptIn(UnstableApi::class)
internal object VideoPlayers {
  private val context = Images.context
  private val files = DefaultDataSource.Factory(context)

  private val cachedFiles by lazy {
    val evictor = LeastRecentlyUsedCacheEvictor(CACHE_SIZE)
    val cache = SimpleCache(File(context.cacheDir, "videos"), evictor, StandaloneDatabaseProvider(context))
    CacheDataSource.Factory()
      .setCache(cache)
      .setUpstreamDataSourceFactory(files)
      .setFlags(CacheDataSource.FLAG_IGNORE_CACHE_ON_ERROR)
  }

  fun create(activity: Context): ExoPlayer = ExoPlayer.Builder(activity).build().apply {
    repeatMode = Player.REPEAT_MODE_ONE
    volume = 0f
  }

  fun sourceOf(uri: String): MediaSource {
    val factory = if (uri.startsWith("http")) cachedFiles else files
    return ProgressiveMediaSource.Factory(factory).createMediaSource(MediaItem.fromUri(uri))
  }
}
