const image = document.querySelector("img")
const isTouchViewport = matchMedia("(pointer: coarse) and (hover: none)").matches
const isPinchZoomed = isTouchViewport && engine !== "firefox"
const ZOOM_LEVELS = [0.25, 0.33, 0.5, 0.67, 0.75, 0.8, 0.9, 1, 1.1, 1.25, 1.5, 1.75, 2, 2.5, 3, 4, 5]
const SCREEN_DENSITIES = [1, 1.25, 1.5, 1.75, 2, 2.25, 2.5, 3, 3.5, 4]
const initialPixelRatio = devicePixelRatio

let shouldShrink = true
let isShrunk = false

const getBrowserZoom = () => {
    const estimate = Math.min(outerWidth / innerWidth, outerHeight / innerHeight)
    const isPossible = (zoom) =>
        SCREEN_DENSITIES.some((density) => Math.abs(devicePixelRatio / zoom / density - 1) < 0.01)
    const candidates = ZOOM_LEVELS.filter(isPossible)
    const distance = (zoom) => Math.abs(Math.log(zoom / estimate))
    return candidates.sort((a, b) => distance(a) - distance(b))[0] ?? 1
}

const getWindow = () => {
    if (engine === "firefox") return { zoom: 1, width: innerWidth, height: innerHeight }
    const zoom = getBrowserZoom()
    const { clientWidth, clientHeight } = document.documentElement
    const width = visualViewport.width + innerWidth - clientWidth
    const height = visualViewport.height + innerHeight - clientHeight
    return { zoom, width: Math.round(width * zoom), height: Math.round(height * zoom) }
}

const getScale = () => {
    const { width, height } = getWindow()
    return Math.min(width / image.naturalWidth, height / image.naturalHeight)
}

const updateFirefoxTitle = (scale) => {
    const size = `${image.naturalWidth}\u00a0\u00d7\u00a0${image.naturalHeight}`
    const details = isPortuguese ? `imagem ${type}, ${size} pixels` : `${type} Image, ${size} pixels`
    const percentage = `${Math.floor(scale * 100)}%`
    const scaled = isPortuguese ? ` - Redimensionada (${percentage})` : ` \u2014 Scaled (${percentage})`
    document.title = `${name} (${details})${isShrunk ? scaled : ""}`
}

const updateAppearance = () => {
    const scale = getScale()
    const isOverflowing = scale < 1
    if (engine === "firefox") {
        const isTall = image.naturalHeight > innerHeight
        image.classList.toggle("shrinkToFit", isShrunk)
        image.classList.toggle("overflowingVertical", !isShrunk && isOverflowing && isTall)
        image.classList.toggle("overflowingHorizontalOnly", !isShrunk && isOverflowing && !isTall)
        updateFirefoxTitle(scale)
        return
    }
    const zoomCursor = shouldShrink ? "zoom-in" : "zoom-out"
    image.style.cursor = isOverflowing ? zoomCursor : ""
}

const restore = () => {
    image.removeAttribute("width")
    image.removeAttribute("height")
    isShrunk = false
}

const shrink = () => {
    const scale = getScale()
    image.width = Math.max(1, Math.floor(image.naturalWidth * scale))
    image.height = Math.max(1, Math.floor(image.naturalHeight * scale))
    isShrunk = true
}

const fitTouchViewport = () => {
    if (engine === "webkit") {
        if (image.naturalWidth <= screen.width) return
        document.querySelector("meta[name=viewport]").content = `width=${image.naturalWidth},viewport-fit=cover`
        return
    }
    const { clientWidth, clientHeight } = document.documentElement
    const width = Math.max(clientWidth, Math.min(image.naturalWidth, clientWidth * 10))
    const container = image.parentElement
    image.style.maxWidth = "100%"
    container.style.width = `${width}px`
    container.style.height = `${Math.max(image.naturalHeight, Math.floor((width * clientHeight) / clientWidth))}px`
}

const fit = () => {
    if (!image.naturalWidth) return
    if (isPinchZoomed) return fitTouchViewport()

    const isFirefoxZoomed = engine === "firefox" && isShrunk && devicePixelRatio !== initialPixelRatio
    if (isFirefoxZoomed) {
        image.classList.toggle("overflowingVertical", image.height > innerHeight)
        return
    }

    if (shouldShrink) {
        if (getScale() < 1) shrink()
        else restore()
    }
    updateAppearance()
}

const toggleZoom = (event) => {
    if (isPinchZoomed || !image.naturalWidth) return
    if (getScale() >= 1) return

    const x = event.clientX - image.offsetLeft
    const y = event.clientY - image.offsetTop
    shouldShrink = !shouldShrink
    if (shouldShrink) {
        fit()
        return
    }

    const { zoom, width, height } = getWindow()
    const scale = image.width / image.naturalWidth
    restore()
    updateAppearance()
    const left = Math.trunc(x / scale - Math.floor(width / 2))
    const top = Math.trunc(y / scale - Math.floor(height / 2))
    scrollTo(left / zoom, top / zoom)
}

const showSize = () => {
    if (engine === "chromium") document.title = `${name} (${image.naturalWidth}\u00d7${image.naturalHeight})`
    fit()
}

const waitForSize = () => {
    if (image.naturalWidth) showSize()
    else if (!image.complete) requestAnimationFrame(waitForSize)
}

const handleLoad = () => {
    image.classList.add("loaded")
    if (engine === "firefox" && type !== "JPEG") image.classList.add("transparent")
    showSize()
}

image.addEventListener("click", toggleZoom)
image.addEventListener("load", handleLoad)
addEventListener("resize", fit)
if (image.complete) handleLoad()
else waitForSize()
