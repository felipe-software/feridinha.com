export const pressHand = (size: number, tipX: number, scale: number) => ({
    scale,
    x: (tipX - size / 2) * (1 - scale),
    y: (-size / 2) * (1 - scale),
})
