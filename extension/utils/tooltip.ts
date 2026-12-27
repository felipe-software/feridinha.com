const SHOW_DELAY = 500
const GAP = 4

export const createTooltip = () => {
    const tooltip = document.createElement("div")
    tooltip.className = "feridinha-tooltip"
    tooltip.setAttribute("aria-hidden", "true")
    let timer: ReturnType<typeof setTimeout> | undefined

    const hide = () => {
        clearTimeout(timer)
        tooltip.remove()
        window.removeEventListener("scroll", hide, true)
    }

    const show = (button: Element) => {
        if (!button.isConnected) return
        document.body.append(tooltip)
        const { left, width, bottom } = button.getBoundingClientRect()
        const halfWidth = tooltip.offsetWidth / 2 + GAP
        const center = Math.min(window.innerWidth - halfWidth, Math.max(halfWidth, left + width / 2))
        tooltip.style.left = `${center}px`
        tooltip.style.top = `${bottom + GAP}px`
        window.addEventListener("scroll", hide, true)
    }

    return {
        setLabel: (label: string) => {
            tooltip.textContent = label
        },
        attachTo: (button: HTMLElement) => {
            button.addEventListener("pointerenter", ({ pointerType }) => {
                if (pointerType === "touch") return
                clearTimeout(timer)
                timer = setTimeout(() => show(button), SHOW_DELAY)
            })
            button.addEventListener("pointerleave", hide)
            button.addEventListener("focus", () => button.matches(":focus-visible") && show(button))
            button.addEventListener("blur", hide)
        },
    }
}
