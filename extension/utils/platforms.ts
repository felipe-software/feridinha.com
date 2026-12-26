export type Platform = {
    weight: number
    mass: number
    loadingScale: number
}

export const TWITTER: Platform = { weight: 0.66, mass: 0.8, loadingScale: 1.3 }
export const INSTAGRAM: Platform = { weight: 0.72, mass: 1, loadingScale: 1.3 }
export const TIKTOK: Platform = { weight: 1, mass: 1.35, loadingScale: 1.3 }
export const REDDIT: Platform = { weight: 0.72, mass: 1.1, loadingScale: 1.8 }
