import { MEDIA_ID_ATTRIBUTE, MEDIA_ID_EVENT } from "@/utils/mediaId"

type Props = { media?: { pk?: unknown }; item?: { id?: unknown } }
type Fiber = { return: Fiber | null; memoizedProps?: Props | null }

const findMediaId = (element: Element) => {
    const fiberKey = Object.keys(element).find((key) => key.startsWith("__reactFiber$"))
    let fiber = fiberKey ? (element as unknown as Record<string, Fiber>)[fiberKey] : null
    while (fiber) {
        const id = fiber.memoizedProps?.media?.pk ?? fiber.memoizedProps?.item?.id
        if (id && /^\d+$/.test(String(id))) return String(id)
        fiber = fiber.return
    }
    return null
}

export default defineContentScript({
    matches: ["https://www.instagram.com/*", "https://www.tiktok.com/*"],
    world: "MAIN",
    main() {
        document.addEventListener(MEDIA_ID_EVENT, ({ target }) => {
            const element = target as Element
            const id = findMediaId(element)
            if (id) element.setAttribute(MEDIA_ID_ATTRIBUTE, id)
        })
    },
})
