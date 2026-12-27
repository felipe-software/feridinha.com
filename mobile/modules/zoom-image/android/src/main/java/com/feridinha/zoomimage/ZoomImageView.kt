package com.feridinha.zoomimage

import android.content.Context
import android.graphics.drawable.Drawable
import android.view.MotionEvent
import androidx.compose.animation.core.SnapSpec
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.SideEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.runtime.snapshotFlow
import androidx.compose.runtime.withFrameNanos
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.platform.ComposeView
import com.bumptech.glide.load.DataSource
import com.bumptech.glide.load.engine.GlideException
import com.bumptech.glide.request.RequestListener
import com.bumptech.glide.request.target.Target
import expo.modules.kotlin.AppContext
import expo.modules.kotlin.viewevent.EventDispatcher
import expo.modules.kotlin.views.ExpoView
import kotlinx.coroutines.Job
import kotlinx.coroutines.flow.distinctUntilChanged
import kotlinx.coroutines.flow.drop
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.launch
import me.saket.telephoto.ExperimentalTelephotoApi
import me.saket.telephoto.zoomable.Viewport
import me.saket.telephoto.zoomable.ZoomSpec
import me.saket.telephoto.zoomable.ZoomableState
import me.saket.telephoto.zoomable.glide.ZoomableGlideImage
import me.saket.telephoto.zoomable.rememberZoomableImageState
import me.saket.telephoto.zoomable.rememberZoomableState
import me.saket.telephoto.zoomable.spatial.CoordinateSpace

private const val MAX_ZOOM = 3f
private const val DOUBLE_TAP_ZOOM = 2.5f
private const val ZOOMED_FRACTION = 0.01f

class ZoomImageView(context: Context, appContext: AppContext) : ExpoView(context, appContext) {
  private val onDisplay by EventDispatcher<Map<String, Int>>()
  private val onFail by EventDispatcher<Unit>()
  private val onTap by EventDispatcher<Unit>()
  private val onTurn by EventDispatcher<Map<String, Int>>()
  private val onZoomedChange by EventDispatcher<Map<String, Boolean>>()

  override val shouldUseAndroidLayout = true

  var uri by mutableStateOf<String?>(null)
  var isCurrent by mutableStateOf(true)

  private val turn = PhotoTurn()
  private val panGuard = PanGuard(this, turn)
  private val twistGesture = TwistGesture(this, turn)

  override fun dispatchTouchEvent(event: MotionEvent): Boolean {
    panGuard.track(event)
    twistGesture.track(event)
    return super.dispatchTouchEvent(event)
  }

  override fun onAttachedToWindow() {
    super.onAttachedToWindow()
    if (childCount > 0) return
    val content = ComposeView(context)
    content.setContent { uri?.let { key(it) { Photo(it) } } }
    addView(content, LayoutParams(LayoutParams.MATCH_PARENT, LayoutParams.MATCH_PARENT))
  }

  @Composable
  private fun Photo(uri: String) {
    val zoom = rememberZoomableState(ZoomSpec(maxZoomFactor = MAX_ZOOM))
    val image = rememberZoomableImageState(zoom)
    val scope = rememberCoroutineScope()
    var settling by remember { mutableStateOf<Job?>(null) }
    SideEffect {
      panGuard.zoom = zoom
      twistGesture.onStart = { settling?.cancel() }
      twistGesture.onRelease = { settling = scope.launch { settleTurn(zoom) } }
    }
    var size by remember { mutableStateOf<Map<String, Int>?>(null) }
    val listener = remember {
      LoadListener(
        onLoad = { size = mapOf("width" to it.intrinsicWidth, "height" to it.intrinsicHeight) },
        onError = { onFail(Unit) },
      )
    }

    ZoomableGlideImage(
      model = uri,
      contentDescription = null,
      modifier = Modifier.turned(turn),
      state = image,
      clipToBounds = false,
      onClick = { if (!panGuard.hasMoved) onTap(Unit) },
      onDoubleClick = ::toggleZoom,
    ) { it.addListener(listener) }

    LaunchedEffect(Unit) {
      snapshotFlow { size.takeIf { image.isImageDisplayed } }.first { it != null }?.let { onDisplay(it) }
    }

    LaunchedEffect(isCurrent) {
      if (isCurrent) return@LaunchedEffect
      settling?.cancel()
      turn.reset()
      zoom.resetZoom(SnapSpec())
    }

    LaunchedEffect(Unit) {
      snapshotFlow { turn.quarters }
        .drop(1)
        .collect { onTurn(mapOf("quarters" to it)) }
    }

    LaunchedEffect(Unit) {
      snapshotFlow { zoom.isZoomed }
        .distinctUntilChanged()
        .drop(1)
        .collect { onZoomedChange(mapOf("isZoomed" to it)) }
    }
  }

  private suspend fun settleTurn(zoom: ZoomableState) {
    withFrameNanos {}
    val steps = turn.pendingQuarters
    val content = zoom.contentRect
    if (steps != 0 && content != null) {
      turn.turnBy(steps, content, Size(width.toFloat(), height.toFloat()))
      zoom.resetZoom(SnapSpec())
    }
    turn.settle()
  }
}

internal val ZoomableState.isZoomed
  get() = (zoomFraction ?: 0f) > ZOOMED_FRACTION

@OptIn(ExperimentalTelephotoApi::class)
internal val ZoomableState.contentRect: Rect?
  get() = with(coordinateSystem) { contentBounds(clipToViewport = false).rectIn(CoordinateSpace.Viewport) }
    .takeIf { it.width > 0 && it.height > 0 }

private suspend fun toggleZoom(zoom: ZoomableState, centroid: Offset) {
  if (zoom.isZoomed) zoom.resetZoom() else zoom.zoomBy(DOUBLE_TAP_ZOOM, centroid)
}

private class LoadListener(
  private val onLoad: (Drawable) -> Unit,
  private val onError: () -> Unit,
) : RequestListener<Drawable> {
  override fun onResourceReady(
    resource: Drawable,
    model: Any,
    target: Target<Drawable>?,
    dataSource: DataSource,
    isFirstResource: Boolean,
  ): Boolean {
    onLoad(resource)
    return false
  }

  override fun onLoadFailed(
    e: GlideException?,
    model: Any?,
    target: Target<Drawable>,
    isFirstResource: Boolean,
  ): Boolean {
    onError()
    return false
  }
}
