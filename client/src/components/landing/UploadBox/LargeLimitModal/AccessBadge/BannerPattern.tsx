import { Pattern } from "@/components/landing/UploadBox/LargeLimitModal/AccessBadge/styles"

export default function BannerPattern() {
    return (
        <Pattern viewBox="0 0 448 336" fontSize="24" aria-hidden>
            <pattern
                id="gg-pattern"
                width="56"
                height="48"
                patternUnits="userSpaceOnUse"
                patternTransform="rotate(-25)"
            >
                <text x="28" y="20.75">
                    GG
                </text>
                <text x="0" y="44.75">
                    GG
                </text>
                <text x="56" y="44.75">
                    GG
                </text>
            </pattern>
            <rect width="448" height="336" fill="url(#gg-pattern)" />
        </Pattern>
    )
}
