const TITLES = {
    pt: { find: "Toque nos\ntrês\npontinhos", choose: "Escolha o\nFeridinha" },
    en: { find: "Tap the\nthree\ndots", choose: "Choose\nFeridinha" },
}

const language = new URLSearchParams(location.search).get("lang") ?? "pt"
const { find, choose } = TITLES[language]

document.documentElement.lang = language
document.querySelector(".find h1").textContent = find
document.querySelector(".choose h1").textContent = choose
