import { mkdir } from "node:fs/promises"
import path from "node:path"
import { pathToFileURL } from "node:url"

const SCREENSHOT = { width: 1080, height: 1920 }
const BANNER = { width: 1024, height: 500 }
const SHOTS = [
    { name: "banner", size: BANNER },
    ...["1-save", "2-share", "3-copy", "4-albums", "5-limit"].map((name) => ({ name, size: SCREENSHOT })),
]

const getSettle = ({ width, height }: typeof SCREENSHOT) => `(async () => {
    await document.fonts.ready
    await Promise.all([...document.images].map((image) => image.decode()))
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    if (innerWidth !== ${width} || innerHeight !== ${height}) throw new Error(innerWidth + "x" + innerHeight)
})()`

const LANGUAGES = ["pt_BR", "en", "en_BR"]
const page = pathToFileURL(path.join(import.meta.dir, "index.html"))
await using view = new Bun.WebView({ ...SCREENSHOT, backend: "chrome" })
await view.navigate(page.href)

for (const language of LANGUAGES) {
    const folder = path.join(import.meta.dir, language)
    await mkdir(folder, { recursive: true })
    for (const [index, { name, size }] of SHOTS.entries()) {
        await view.cdp("Emulation.setDeviceMetricsOverride", { ...size, deviceScaleFactor: 1, mobile: false })
        await view.navigate(`${page}?lang=${language}&shot=${index + 1}`)
        await view.evaluate(getSettle(size))
        const image = await view.screenshot({ format: "jpeg", quality: 92 })
        await Bun.write(path.join(folder, `${name}.jpg`), image)
    }
    console.log(`${language}: ${SHOTS.length}`)
}
