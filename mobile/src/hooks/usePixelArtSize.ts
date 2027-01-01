import { useWindowScene } from "nitro-ui-renderer"

const ART_SIDE = 32

// The art is 32x32, so only multiples of 32 screen pixels keep its pixels even.
export const usePixelArtSize = (size: number) => {
    const scale = useWindowScene().windows[0]?.screen.displayScale ?? 1
    return (Math.max(1, Math.floor((size * scale) / ART_SIDE)) * ART_SIDE) / scale
}
