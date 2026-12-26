import { down, type Layer } from "./logo"

type Badge = {
    size: number
    outline: string
    sky: Layer
    rim: Layer
    clouds: Layer[]
    markScale: number
    shadow: { width: number; color: string; opacity: number }
}

const SIZE = 586
const EDGE = { x: 100.44, y: 7.56, corner: 101.1, side: 2457 }
const RIM_WIDTH = 13

const squircle = (inset: number, isReversed = false) => {
    const slant = Math.asin((SIZE / 2 - EDGE.x) / EDGE.side)
    const x = EDGE.x + inset * Math.sin(slant)
    const y = EDGE.y + inset * Math.cos(slant)
    const [farX, farY] = [SIZE - x, SIZE - y]
    const corners = [
        [x, y],
        [farX, y],
        [farY, x],
        [farY, farX],
        [farX, farY],
        [x, farY],
        [y, farX],
        [y, x],
    ].map(([px, py]) => `${px!.toFixed(2)} ${py!.toFixed(2)}`)
    const order = isReversed ? corners.toReversed() : corners
    const sweep = isReversed ? 0 : 1
    const arcs = [...order.slice(1), order[0]].map((end, i) => {
        const radius = (i % 2 === 0 ? EDGE.side : EDGE.corner) - inset
        return `A${radius} ${radius} 0 0 ${sweep} ${end}`
    })
    return `M${order[0]}${arcs.join("")}Z`
}

export const BADGE: Badge = {
    size: SIZE,
    outline: squircle(0),
    sky: {
        d: "M-300-300H900V900H-300Z",
        fill: down(0, 586, [0, "#3e1b5a"], [1, "#682e98"]),
    },
    rim: {
        d: squircle(0) + squircle(RIM_WIDTH, true),
        fill: down(0, 586, [0, "#ffcee1", 0.14], [0.22, "#ffcee1", 0.109], [0.51, "#ffcee1", 0.055], [1, "#ffcee1", 0]),
    },
    clouds: [
        {
            d: "M-300 137.7H-87.9A133.7 133.7 0 0 1 45.1 258.1A140.2 140.2 0 0 1 173.9 377.9A72 72 0 0 1 272 445V900H-300Z",
            fill: {
                from: [-89, 118],
                to: [-208, 276],
                stops: [
                    [0, "#3b1a57"],
                    [0.5, "#3e1b5a"],
                    [1, "#451e65"],
                ],
            },
            opacity: 0.57,
        },
        {
            d: "M900 218.2H657A220.7 220.7 0 0 0 441.3 392.2A141.1 141.1 0 0 0 252.1 524.9V900H900Z",
            fill: {
                from: [174, 410],
                to: [267, 630],
                stops: [
                    [0, "#2a143d"],
                    [0.5, "#381a51"],
                    [1, "#451f64"],
                ],
            },
            opacity: 0.4,
        },
        {
            d: "M163.3 900V600A140.5 140.5 0 0 1 438.5 560A139.9 139.9 0 0 1 686.2 649.1V900Z",
            fill: {
                from: [-80, 376],
                to: [-103, 482],
                stops: [
                    [0, "#451f65"],
                    [0.5, "#48206a"],
                    [1, "#502375"],
                ],
            },
        },
        {
            d: "M-78 900V589.9A140.8 140.8 0 0 1 188.9 527.3A138 138 0 0 1 311.9 664.5V900Z",
            fill: {
                from: [94, 593],
                to: [71, 449],
                stops: [
                    [0, "#582781"],
                    [0.5, "#5b2885"],
                    [1, "#5e2a89"],
                ],
            },
        },
    ],
    markScale: 1 / 3,
    shadow: { width: 10, color: "#000000", opacity: 0.195 },
}
