export const MEDIA_ID_EVENT = "feridinha:media-id"
export const MEDIA_ID_ATTRIBUTE = "data-feridinha-media-id"

const SHORTCODE_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_"

export const requestMediaId = (element: Element) => {
    element.dispatchEvent(new CustomEvent(MEDIA_ID_EVENT, { bubbles: true }))
    const id = element.getAttribute(MEDIA_ID_ATTRIBUTE)
    element.removeAttribute(MEDIA_ID_ATTRIBUTE)
    return id && /^\d+$/.test(id) ? id : null
}

export const toShortcode = (mediaId: string) => {
    let shortcode = ""
    for (let rest = BigInt(mediaId); rest > 0n; rest /= 64n) {
        shortcode = SHORTCODE_ALPHABET[Number(rest % 64n)] + shortcode
    }
    return shortcode
}
