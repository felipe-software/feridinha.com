package com.margelo.nitro.app.media

import com.bumptech.glide.load.Options
import com.bumptech.glide.load.model.GlideUrl
import com.bumptech.glide.load.model.ModelLoader
import com.bumptech.glide.load.model.ModelLoaderFactory
import com.bumptech.glide.load.model.MultiModelLoaderFactory
import java.io.InputStream

internal class CronetLoader : ModelLoader<GlideUrl, InputStream> {
  override fun buildLoadData(url: GlideUrl, width: Int, height: Int, options: Options) =
    ModelLoader.LoadData(url, CronetFetcher(url))

  override fun handles(url: GlideUrl) = true

  class Factory : ModelLoaderFactory<GlideUrl, InputStream> {
    override fun build(loaders: MultiModelLoaderFactory): ModelLoader<GlideUrl, InputStream> = CronetLoader()

    override fun teardown() = Unit
  }
}
