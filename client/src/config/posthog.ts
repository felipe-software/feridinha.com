export const POSTHOG_PROXY_PATH = "/faro"
export const POSTHOG_ALIAS_PATH = `${POSTHOG_PROXY_PATH}/aux`

export const obfuscatePostHogUrl = (url: URL) => {
    const encodedPath = btoa(`${url.pathname}${url.search}`)
        .replaceAll("+", "-")
        .replaceAll("/", "_")
        .replace(/=+$/, "")

    return new URL(`${POSTHOG_ALIAS_PATH}/${encodedPath}`, url)
}
