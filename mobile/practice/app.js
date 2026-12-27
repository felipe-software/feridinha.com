const TITLES = {
    pt: { more: "Toque nos\ntrês\npontinhos", pull: "Arraste\na lista\npara cima", choose: "Escolha o\nFeridinha" },
    en: { more: "Tap the\nthree\ndots", pull: "Swipe\nthe list\nup", choose: "Choose\nFeridinha" },
}

const TILES = {
    more: { name: "dots", content: "<i></i><i></i><i></i>" },
    pull: {
        name: "list",
        content: `
            <svg viewBox="0 0 150 90" fill="none" stroke="#111218" stroke-width="32" stroke-linecap="round" stroke-linejoin="round">
                <path d="M18 72 75 18l57 54" />
            </svg>
            <i></i>`,
    },
}

const query = new URLSearchParams(location.search)
const language = query.get("lang") ?? "pt"
const lesson = query.get("lesson") ?? "more"
const { name, content } = TILES[lesson]
const tile = document.querySelector(".find .tile")

document.documentElement.lang = language
document.querySelector(".find h1").textContent = TITLES[language][lesson]
document.querySelector(".choose h1").textContent = TITLES[language].choose
tile.classList.add(name)
tile.innerHTML = content
