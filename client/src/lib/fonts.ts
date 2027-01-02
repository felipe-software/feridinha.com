import { Inter } from "next/font/google"
import localFont from "next/font/local"

export const inter = Inter({
    subsets: ["latin"],
    display: "swap",
    fallback: ["system-ui", "sans-serif"],
})

export const icons = localFont({
    src: "../assets/fonts/my_icons.woff2",
    weight: "100 700",
    display: "block",
    variable: "--font-icons",
    fallback: ["Icon Placeholder"],
    adjustFontFallback: false,
})
