document.querySelectorAll("[data-icon]").forEach((element) => {
    element.innerHTML = ICONS[element.dataset.icon]
})
