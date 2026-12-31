const TEXTS = {
    en: { hint: "Right before bookmark.", tweet: "his first day out" },
    pt_BR: { hint: "Ao lado de salvar.", tweet: "primeiro passeio dele" },
}

const texts = TEXTS[new URLSearchParams(location.search).get("language")]
document.querySelectorAll("[data-text]").forEach((element) => {
    element.textContent = texts[element.dataset.text]
})
