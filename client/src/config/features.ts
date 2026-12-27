export const IS_MURAL_AVAILABLE = false

export const IS_OPEN_SOURCE_ALREADY =
    process.env.IS_OPEN_SOURCE_ALREADY?.toLowerCase() === "true"

export const IS_HOME_TUTORIAL_ENABLED =
    process.env.NEXT_PUBLIC_IS_HOME_TUTORIAL_ENABLED?.toLowerCase() === "true"

export const HOME_TUTORIAL_FLAG = "home-extension-tutorial"

export const DAILY_HIGHLIGHT_FLAG = "daily-highlight"
