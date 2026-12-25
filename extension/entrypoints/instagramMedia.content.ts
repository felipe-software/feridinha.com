import { MEDIA_ID_ATTRIBUTE, MEDIA_ID_EVENT } from "@/utils/mediaId"

type Fiber = { return: Fiber | null; memoizedProps?: { media?: { pk?: unknown } } | null }

const findMediaId = (element: Element) => {
    const fiberKey = Object.keys(element).find((key) => key.startsWith("__reactFiber$"))
    let fiber = fiberKey ? (element as unknown as Record<string, Fiber>)[fiberKey] : null
    while (fiber) {
        const id = fiber.memoizedProps?.media?.pk
        if (id) return String(id)
        fiber = fiber.return
    }
    return null
}

export default defineContentScript({
    matches: ["https://www.instagram.com/*"],
    world: "MAIN",
    main() {
        document.addEventListener(MEDIA_ID_EVENT, ({ target }) => {
            const element = target as Element
            const id = findMediaId(element)
            if (id) element.setAttribute(MEDIA_ID_ATTRIBUTE, id)
        })
    },
})
