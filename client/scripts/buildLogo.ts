import { LOGO, LOGO_CENTER, LOGO_LAYERS, LOGO_SIZE, type Gradient, type Layer } from "extension/logo"
import { BADGE } from "extension/logoBadge"
import path from "node:path"
import sharp from "sharp"

type Box = { x: number; y: number; width: number; height: number }

const ROOT = path.join(import.meta.dir, "../..")
const CLIENT = "client/public"
const EXTENSION = "extension/public/icon"
const MOBILE = "mobile/assets"
const TILE = "mobile/modules/share-sheet/android/src/main/res/drawable/feridinha_tile.xml"

const SUPERSAMPLING = 4
const MAX_RENDER_SIZE = 4096
const APP_ICON_SIZE = 1024
const APP_VIEW = 555
const APP_MARK_SCALE = 0.275
const ADAPTIVE_BLEED = 108 / 72

const SILHOUETTE = [LOGO.stem, LOGO.bar, LOGO.hook].map(({ shape }) => shape.d).join("")

const attributes = (values: Record<string, string | number | undefined>) =>
    Object.entries(values)
        .filter(([, value]) => value !== undefined)
        .map(([name, value]) => `${name}="${value}"`)
        .join(" ")

const createSvg = (box: Box, draw: (paint: (layers: Layer[]) => string) => string) => {
    const gradients: string[] = []

    const addGradient = ({ from, to, stops }: Gradient) => {
        const id = `g${gradients.length}`
        const line = { x1: from[0], y1: from[1], x2: to[0], y2: to[1] }
        const colors = stops.map(
            ([offset, color, opacity]) =>
                `<stop ${attributes({ offset, "stop-color": color, "stop-opacity": opacity })}/>`,
        )
        gradients.push(
            `<linearGradient ${attributes({ id, gradientUnits: "userSpaceOnUse", ...line })}>${colors.join("")}</linearGradient>`,
        )
        return `url(#${id})`
    }
    const paint = (layers: Layer[]) =>
        layers
            .map(({ d, fill, opacity }) => {
                const color = typeof fill === "string" ? fill : addGradient(fill)
                return `<path ${attributes({ d, fill: color, opacity })}/>`
            })
            .join("\n")

    const body = draw(paint)
    const { x, y, width, height } = box
    const size = attributes({ width, height, viewBox: `${x} ${y} ${width} ${height}` })
    return `<svg xmlns="http://www.w3.org/2000/svg" ${size}>\n<defs>\n${gradients.join("\n")}\n</defs>\n${body}\n</svg>\n`
}

const centerMark = (content: string, scale: number) => {
    const center = BADGE.size / 2
    const [x, y] = LOGO_CENTER
    return `<g transform="translate(${center} ${center}) scale(${scale}) translate(${-x} ${-y})">\n${content}\n</g>`
}

const createShadow = (scale: number) => {
    const { width, color, opacity } = BADGE.shadow
    const strokeWidth = (2 * width) / BADGE.markScale
    const shadow = `<path ${attributes({ d: SILHOUETTE, fill: color, stroke: color, "stroke-width": strokeWidth, "stroke-linejoin": "round", opacity })}/>`
    return centerMark(shadow, scale)
}

const centeredBox = (size: number): Box => {
    const start = (BADGE.size - size) / 2
    return { x: start, y: start, width: size, height: size }
}

const mark = createSvg({ x: 0, y: 0, ...LOGO_SIZE }, (paint) => paint(LOGO_LAYERS))

const badge = createSvg(centeredBox(BADGE.size), (paint) => {
    const { outline, sky, rim, clouds, markScale } = BADGE
    const backdrop = paint([sky, rim, ...clouds])
    const clip = `<clipPath id="outline"><path d="${outline}"/></clipPath>`
    const foreground = createShadow(markScale) + centerMark(paint(LOGO_LAYERS), markScale)
    return `${clip}\n<g clip-path="url(#outline)">\n${backdrop}\n</g>\n${foreground}`
})

const drawBackdrop = (paint: (layers: Layer[]) => string) => paint([BADGE.sky, ...BADGE.clouds])
const drawAppMark = (paint: (layers: Layer[]) => string) =>
    createShadow(APP_MARK_SCALE) + centerMark(paint(LOGO_LAYERS), APP_MARK_SCALE)

const appIcon = createSvg(centeredBox(APP_VIEW), (paint) => drawBackdrop(paint) + drawAppMark(paint))
const adaptiveBackground = createSvg(centeredBox(APP_VIEW * ADAPTIVE_BLEED), drawBackdrop)
const adaptiveForeground = createSvg(centeredBox(APP_VIEW * ADAPTIVE_BLEED), drawAppMark)

const tile = () => {
    const viewport = 1420
    const [x, y] = LOGO_CENTER
    return `<vector xmlns:android="http://schemas.android.com/apk/res/android"
  android:width="24dp"
  android:height="24dp"
  android:viewportWidth="${viewport}"
  android:viewportHeight="${viewport}">
  <group android:translateX="${viewport / 2 - x}" android:translateY="${viewport / 2 - y}">
    <path
      android:fillColor="@android:color/white"
      android:pathData="${SILHOUETTE}" />
  </group>
</vector>
`
}

const render = async (svg: string, size: number, margin = 0) => {
    const [, width, height] = svg.match(/width="([\d.]+)" height="([\d.]+)"/)!.map(Number)
    const inner = size - margin * 2
    const renderWidth = Math.min(MAX_RENDER_SIZE, inner * SUPERSAMPLING)
    const large = await sharp(Buffer.from(svg), { density: (72 * renderWidth) / width! })
        .png()
        .toBuffer()
    return sharp(large)
        .resize(inner, Math.round((inner * height!) / width!))
        .extend({ top: margin, bottom: margin, left: margin, right: margin, background: "#0000" })
        .png({ compressionLevel: 9 })
}

const createIco = (images: { size: number; png: Buffer }[]) => {
    const header = Buffer.alloc(6 + 16 * images.length)
    header.writeUInt16LE(1, 2)
    header.writeUInt16LE(images.length, 4)
    let offset = header.length
    images.forEach(({ size, png }, i) => {
        const entry = 6 + 16 * i
        header.writeUInt8(size, entry)
        header.writeUInt8(size, entry + 1)
        header.writeUInt16LE(1, entry + 4)
        header.writeUInt16LE(32, entry + 6)
        header.writeUInt32LE(png.length, entry + 8)
        header.writeUInt32LE(offset, entry + 12)
        offset += png.length
    })
    return Buffer.concat([header, ...images.map(({ png }) => png)])
}

const save = async (file: string, content: string | Buffer) => {
    await Bun.write(path.join(ROOT, file), content)
    console.log(file)
}

const savePng = async (file: string, svg: string, size: number, margin?: number) =>
    save(file, await (await render(svg, size, margin)).toBuffer())

await save(`${CLIENT}/icon.svg`, mark)
await save(`${CLIENT}/favicon.svg`, badge)
await save(TILE, tile())

await savePng(`${CLIENT}/icon.png`, mark, LOGO_SIZE.width)
await savePng(`${CLIENT}/favicon.png`, badge, BADGE.size)
await savePng(`${CLIENT}/apple-touch-icon.png`, badge, 180)
await savePng(`${CLIENT}/android-chrome-192x192.png`, badge, 192)
await savePng(`${CLIENT}/android-chrome-512x512.png`, badge, 512)

const icoImages = await Promise.all(
    [16, 32, 48].map(async (size) => ({ size, png: await (await render(badge, size)).toBuffer() })),
)
await save(`${CLIENT}/favicon.ico`, createIco(icoImages))

for (const size of [16, 32, 48, 64, 96]) await savePng(`${EXTENSION}/${size}.png`, badge, size)
await savePng(`${EXTENSION}/128.png`, badge, 128, 16)

await savePng(`${MOBILE}/adaptive-icon.png`, adaptiveForeground, APP_ICON_SIZE)
await savePng(`${MOBILE}/adaptive-icon-background.png`, adaptiveBackground, APP_ICON_SIZE)
await save(`${MOBILE}/icon.png`, await (await render(appIcon, APP_ICON_SIZE)).removeAlpha().toBuffer())
