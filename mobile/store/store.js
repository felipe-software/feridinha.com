const MARGIN = 120
const HEIGHT = 1920

const picked = Number(new URLSearchParams(location.search).get("shot"))

const fitScreens = () =>
    document.documentElement.style.setProperty("--fit", document.documentElement.clientHeight / (HEIGHT + MARGIN))

document.querySelectorAll("[data-ui]").forEach((element) => {
    element.innerHTML = UI[element.dataset.ui](element.dataset)
})

if (picked) {
    document.documentElement.classList.add("is-export")
    document.querySelectorAll(".shot")[picked - 1].classList.add("is-picked")
} else {
    fitScreens()
    addEventListener("resize", fitScreens)
}
