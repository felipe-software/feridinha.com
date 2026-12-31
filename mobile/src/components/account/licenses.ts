import { messages } from "@/i18n"

const { icons, font, library } = messages.licenseKinds

export const LICENSES = [
    { name: "Solar", kind: icons, license: "CC BY 4.0", repository: "saoudi-h/solar-icons" },
    { name: "Font Awesome", kind: icons, license: "CC BY 4.0", repository: "FortAwesome/Font-Awesome" },
    { name: "Inter", kind: font, license: "OFL 1.1", repository: "rsms/inter" },
    { name: "NitroUI", kind: library, license: "MIT", repository: "margelo/nitro-ui" },
    { name: "React", kind: library, license: "MIT", repository: "react/react" },
    { name: "Glide", kind: library, license: "BSD, MIT, Apache 2.0", repository: "bumptech/glide" },
    { name: "AndroidX", kind: library, license: "Apache 2.0", repository: "androidx/androidx" },
    { name: "PostHog", kind: library, license: "MIT", repository: "PostHog/posthog-android" },
]
