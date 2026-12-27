export type Point = [x: number, y: number]
export type PieceName = "bar" | "stem" | "hook"
export type Stop = [offset: number, color: string, opacity?: number]
export type Gradient = { from: Point; to: Point; stops: Stop[] }
export type Layer = { d: string; fill: string | Gradient; opacity?: number }
export type Star = { x: number; y: number; radius: number; tilt?: number; fill: string; opacity: number }
export type Piece = { shape: Layer; details: Layer[]; stars: Star[] }

export const LOGO_SIZE = { width: 1188, height: 1349 }
export const LOGO_CENTER: Point = [594.5, 674.5]

const STAR_CORNERS: Point[] = [
    [0, -1],
    [0.2, -1],
    [0.27, -0.5],
    [0.4, -0.4],
    [0.5, -0.27],
    [1, -0.2],
]

export const drawStar = ({ x, y, radius, tilt = 0 }: Pick<Star, "x" | "y" | "radius" | "tilt">) => {
    const points = [0, 1, 2, 3, 4].flatMap((quarter) => {
        const angle = tilt + (quarter * Math.PI) / 2
        return STAR_CORNERS.map(([px, py]) => {
            const starX = x + radius * (px * Math.cos(angle) - py * Math.sin(angle))
            const starY = y + radius * (px * Math.sin(angle) + py * Math.cos(angle))
            return `${starX.toFixed(2)} ${starY.toFixed(2)}`
        })
    })
    return `M${points[0]}C${points.slice(1, STAR_CORNERS.length * 4 + 1).join(" ")}Z`
}

export const down = (top: number, bottom: number, ...stops: Stop[]): Gradient => ({
    from: [0, top],
    to: [0, bottom],
    stops,
})

const LIGHT = "#c86de6"

export const PIECE_COLORS: Record<PieceName, [red: number, green: number, blue: number]> = {
    bar: [177, 58, 236],
    stem: [207, 134, 234],
    hook: [145, 48, 196],
}

export const LOGO: Record<PieceName, Piece> = {
    stem: {
        shape: { d: "M385 850H245V315A294 294 0 0 0 364 340H526V850Z", fill: LIGHT, opacity: 0.36 },
        details: [],
        stars: [],
    },
    bar: {
        shape: {
            d: "M70.3 59H1056A63 63 0 0 1 1119 122V340H364A294 294 0 0 1 70.3 59Z",
            fill: down(59, 340, [0, "#9d2fd0"], [1, "#952bc5"]),
        },
        details: [
            {
                d: "M70.3 59H1056A63 63 0 0 1 1119 120A95.2 95.2 0 0 0 1050 90.2H73.3A294 294 0 0 1 70.3 59Z",
                fill: LIGHT,
            },
            {
                d: "M90.9 155C343 111.3 449 250.1 464.5 259.5C499.1 255.9 690.4 204.5 947 340H364A294 294 0 0 1 90.9 155Z",
                fill: down(146, 340, [0, "#b540ec"], [1, "#ac3ae1"]),
            },
        ],
        stars: [
            { x: 327, y: 255, radius: 35.5, tilt: Math.PI / 4, fill: "#8815bf", opacity: 0.5 },
            { x: 869, y: 228.5, radius: 66, fill: "#7005a2", opacity: 0.5 },
        ],
    },
    hook: {
        shape: {
            d: "M986.7 824H588A62 62 0 0 0 526 885.5V1289.7A294 294 0 0 1 245 996V837A294 294 0 0 1 539 543H693A294 294 0 0 1 986.7 824Z",
            fill: down(543, 1000, [0, "#9b30cc"], [0.475, "#8725b4"], [1, "#7f21aa"]),
        },
        details: [
            {
                d: "M245 862V837A294 294 0 0 1 539 543H693A294 294 0 0 1 827 575.3H541A264 264 0 0 0 279.5 803Z",
                fill: {
                    from: [470, 552.5],
                    to: [538.4, 737.4],
                    stops: [
                        [0, LIGHT, 0.96],
                        [0.2, LIGHT, 0.85],
                        [0.4, LIGHT, 0.62],
                        [0.6, LIGHT, 0.36],
                        [0.8, LIGHT, 0.21],
                        [1, LIGHT, 0.07],
                    ],
                },
            },
            {
                d: "M245 976A273.3 273.3 0 0 1 456.5 884.3C482.6 837.4 671.5 653.9 934.3 669A294 294 0 0 1 986.7 824H588A62 62 0 0 0 526 885.5V1289.7A294 294 0 0 1 245 996Z",
                fill: down(668, 1290, [0, "#9a3bd5"], [1, "#781ea1"]),
            },
        ],
        stars: [
            { x: 650.5, y: 676.5, radius: 33.7, fill: "#670196", opacity: 0.5 },
            { x: 366, y: 919.5, radius: 66, fill: "#570088", opacity: 0.4 },
        ],
    },
}

const getLayers = ({ shape, details, stars }: Piece): Layer[] => [
    shape,
    ...details,
    ...stars.map((star) => ({ d: drawStar(star), fill: star.fill, opacity: star.opacity })),
]

export const LOGO_LAYERS = [LOGO.stem, LOGO.bar, LOGO.hook].flatMap(getLayers)
