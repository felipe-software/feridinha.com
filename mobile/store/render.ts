import { mkdir } from "node:fs/promises"
import path from "node:path"
import { pathToFileURL } from "node:url"

const SIZE = { width: 1080, height: 1920 }

const settle = `(async () => {
    await document.fonts.ready
    await Promise.all([...document.images].map((image) => image.decode()))
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    if (innerWidth !== ${SIZE.width} || innerHeight !== ${SIZE.height}) throw new Error(innerWidth + "x" + innerHeight)
})()`

const NAMES = ["1-save", "2-share", "3-copy", "4-albums", "5-limit"]
const page = pathToFileURL(path.join(import.meta.dir, "index.html"))
const folder = path.join(import.meta.dir, "pt_BR")

await mkdir(folder, { recursive: true })
await using view = new Bun.WebView({ ...SIZE, backend: "chrome" })
await view.navigate(page.href)
await view.cdp("Emulation.setDeviceMetricsOverride", { ...SIZE, deviceScaleFactor: 1, mobile: false })

for (const [index, name] of NAMES.entries()) {
    await view.navigate(`${page}?shot=${index + 1}`)
    await view.evaluate(settle)
    const image = await view.screenshot({ format: "jpeg", quality: 92 })
    await Bun.write(path.join(folder, `${name}.jpg`), image)
}
console.log(`pt_BR: ${NAMES.length}`)
