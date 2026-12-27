import path from "node:path"
import { pathToFileURL } from "node:url"

const SIZE = { width: 1080, height: 1080 }
const FOLDERS = ["../android/app/src/main/assets/practice", "../../client/public/app"]
const LANGUAGES = ["pt", "en"]
const LESSONS = ["more", "pull"]
const SETTLE = `(async () => {
    await document.fonts.ready
    await Promise.all([...document.images].map((image) => image.decode()))
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
})()`

const page = pathToFileURL(path.join(import.meta.dir, "index.html"))
await using view = new Bun.WebView({ ...SIZE, backend: "chrome" })
await view.navigate(page.href)
await view.cdp("Emulation.setDeviceMetricsOverride", { ...SIZE, deviceScaleFactor: 1, mobile: false })

for (const language of LANGUAGES) {
    for (const lesson of LESSONS) {
        await view.navigate(`${page}?lang=${language}&lesson=${lesson}`)
        await view.evaluate(SETTLE)
        const image = await view.screenshot({ format: "png" })
        const name = `practice-${lesson}-${language}.png`
        for (const folder of FOLDERS) await Bun.write(path.join(import.meta.dir, folder, name), image)
        console.log(name)
    }
}
