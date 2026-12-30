import path from "node:path"
import { pathToFileURL } from "node:url"

const SIZES = [
    { width: 1400, height: 560 },
    { width: 440, height: 280, className: "is-small" },
]

const getSettle = (className = "") => `(async () => {
    document.body.className = "${className}"
    await document.fonts.ready
    await Promise.all([...document.images].map((image) => image.decode()))
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
})()`

const page = pathToFileURL(path.join(import.meta.dir, "index.html"))
await using view = new Bun.WebView({ width: 1400, height: 560, backend: "chrome" })
await view.navigate(page.href)

for (const { width, height, className } of SIZES) {
    await view.cdp("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: false })
    await view.evaluate(getSettle(className))
    const image = await view.screenshot({ format: "jpeg", quality: 92 })
    const name = `promo-${width}x${height}.jpg`
    await Bun.write(path.join(import.meta.dir, "..", name), image)
    console.log(name)
}
