const ROOT = document.currentScript.src.replace(/app\.js.*$/, "")
const LOGO = `${ROOT}../src/icons/logo.svg`
const LAUNCHER = `${ROOT}../android/app/src/main/res/mipmap-xxxhdpi/ic_launcher`

const SIGNALS =
    '<svg viewBox="0 0 50 14"><g fill="currentColor"><path d="M12 1v12H0Z"/><path d="M23 3.2a10 10 0 0 0-7.6 0L23 13l7.6-9.8A10 10 0 0 0 23 3.2Z" transform="translate(-1)"/><rect x="36" y="1" width="8" height="12.5" rx="2"/></g></svg>'

const STATUS = {
    done: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10.6" fill="#b13aec"/><path d="M7.4 12.27 9.9 14.75Q10.75 15.6 11.5 14.73L16.61 8.84" fill="none" stroke="#f8f8f8" stroke-width="2.9" stroke-linecap="round"/></svg>',
    limit: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10.6" fill="#f8f8f8"/><path d="M12 16.9V7.4M8.2 11 12 7.2 15.8 11" fill="none" stroke="#b13aec" stroke-width="2.9" stroke-linecap="round" stroke-linejoin="round"/></svg>',
}

const LIBRARY = {
    folders: [
        { name: TEXT.kittens, count: 112, photos: ["kitten", "laughing-cat", "big-ears"] },
        { name: TEXT.ducklings, count: 48, photos: ["duckling", "brood", "mandarins"] },
        { name: TEXT.reactions, count: 23, photos: ["grumpy-cat", "surprised-cat", "goose"] },
        { name: TEXT.rubberDucks, count: 9, photos: ["bath", "rubber-ducks", "bath"] },
    ],
    days: [
        { label: TEXT.today, photos: ["laughing-cat 0:14", "duckling", "big-ears", "goose 0:32", "kitten", "calico"] },
        {
            label: TEXT.yesterday,
            photos: ["tuxedo", "rubber-ducks", "surprised-cat 1:07", "swan", "tall-cat 0:09", "hen"],
        },
        { label: TEXT.thursday, photos: ["white-kitten", "crested 0:21", "grumpy-cat"] },
    ],
}

const ACTIONS = {
    x: [["comment", "23"], ["repost", "148"], ["heart", "912"], ["views", TEXT.views], ["bookmark"], ["x-share"]],
    instagram: [["heart", TEXT.likes], ["comment", "913"], ["instagram-share", TEXT.shares], ["bookmark"]],
    tiktok: [
        ["heart", TEXT.likes],
        ["comment", "913"],
        ["bookmark", TEXT.bookmarks],
        ["tiktok-share", TEXT.shares],
    ],
}

const getPhoto = (name) => `${ROOT}photos/${name}.jpg`
const drawPhoto = (name, className = "") => `<img class="${className}" src="${getPhoto(name)}" alt="" />`
const drawAvatar = (name) => `<span class="avatar">${drawPhoto(name)}</span>`

const drawStatusBar = () => `<div class="status-bar"><span>12:30</span>${SIGNALS}</div>`
const drawGesture = () => '<div class="gesture"></div>'
const drawApp = (content) => `<div class="app">${drawStatusBar()}${content}${drawGesture()}</div>`

const drawIcon = (name) => `<i>${ICONS[name]}</i>`
const drawAction = ([icon, label = ""]) =>
    `<span class="action ${icon.endsWith("-share") ? "is-share" : ""}">${drawIcon(icon)}${label && `<span>${label}</span>`}</span>`
const drawActionRow = ({ network }) =>
    `<div class="actions is-${network}">${ACTIONS[network].map(drawAction).join("")}</div>`

const drawRailButton = ({ icon, label, tone = "" }) =>
    `<div class="rail-button ${tone}"><i>${ICONS[icon]}</i>${label}</div>`

const drawActions = () =>
    [
        { icon: "copy", label: TEXT.copyFile, tone: "is-purple" },
        { icon: "link", label: TEXT.copyLink },
        { icon: "share", label: TEXT.share },
    ]
        .map(drawRailButton)
        .join("")

const drawWave = () => {
    const crest = Array.from({ length: 81 }, (_, i) => {
        const y = 14 - Math.sin((i / 80) * Math.PI * 2 + 0.6) * 13
        return `${(i * 412) / 80} ${y.toFixed(2)}`
    })
    return `<svg viewBox="0 0 412 28" preserveAspectRatio="none"><path fill="currentColor" d="M${crest.join("L")}L412 28L0 28Z"/></svg>`
}

const drawSheetFooter = () =>
    `<div class="sheet-footer"><div class="status">${STATUS.done}${TEXT.done}</div><div class="rail">${drawActions()}</div></div>`

const drawSheet = ({ photo, position = "center" }) =>
    `<div class="sheet"><div class="handle"></div><img src="${getPhoto(photo)}" alt="" style="object-position:${position}" /><div class="shade"></div>${drawSheetFooter()}</div>`

const drawLimitFooter = () =>
    `<div class="sheet-footer"><div class="status">${STATUS.limit}${TEXT.limit}</div><div class="rail">${drawRailButton({ icon: "login", label: TEXT.login, tone: "is-light" })}</div></div>`

const drawLimitSheet = ({ level = 24 }) =>
    `<div class="sheet limit" style="--level:${level}px"><div class="handle"></div><div class="liquid">${drawWave()}</div><div class="number">100MB</div>${drawLimitFooter()}</div>`

const POSTS = {
    x: (photo) =>
        `<div class="post"><header>${drawAvatar("mallard")}<div>Bia Nogueira<br /><small>@bianogs</small></div></header><p>${TEXT.post}</p><figure class="is-inset">${drawPhoto(photo)}</figure>${drawActionRow({ network: "x" })}</div>`,
    instagram: (photo) =>
        `<div class="post is-instagram"><header>${drawAvatar("white-goose")}caio.nafoz</header><figure>${drawPhoto(photo)}</figure>${drawActionRow({ network: "instagram" })}</div>`,
    tiktok: (photo) =>
        `<div class="post is-full"><figure>${drawPhoto(photo)}</figure>${drawActionRow({ network: "tiktok" })}</div>`,
}

const CUTOUT = { x: 0.004, y: 0, size: 0.8094 }

const TARGETS = [
    "whatsapp",
    "telegram",
    "facebook",
    "gmail",
    "discord",
    "messenger",
    "feridinha",
    "instagram",
    "pinterest",
    "bluetooth",
    "slack",
    "signal",
]

const drawTarget = (name) =>
    name === "feridinha"
        ? `<div class="target is-feridinha"><i><img src="${LOGO}" alt="" /></i>${TEXT.brand}</div>`
        : `<div class="target"><i>${ICONS[name]}</i><u></u></div>`

const drawShareList = () =>
    `<div class="share-list"><div class="link">${TEXT.link}</div><div class="targets">${TARGETS.map(drawTarget).join("")}</div></div>`

const drawFolder = ({ name, count, photos }) =>
    `<div class="folder">${photos.map((photo) => `<i>${drawPhoto(photo)}</i>`).join("")}<b>${name}<small>${count}</small></b></div>`

const drawCell = (entry) => {
    const [photo, duration] = entry.split(" ")
    return `<div class="cell">${drawPhoto(photo)}${duration ? `<span>${duration}</span>` : ""}</div>`
}

const drawDay = ({ label, photos }) =>
    `<div class="day">${label}</div><div class="cells">${photos.map(drawCell).join("")}</div>`

const drawAlbum = ({ name, count, animals }) =>
    `<div class="folder is-open">${animals
        .split(" ")
        .map((animal) => `<img src="${ROOT}cutouts/${animal}.webp" alt="" />`)
        .join("")}<b>${TEXT[name]}<small>${count}</small></b></div>`

const drawBrand = () =>
    `<i>${["background", "foreground"].map((layer) => `<img src="${LAUNCHER}_${layer}.png" alt="" />`).join("")}</i>${TEXT.brand}`

const drawPop = ({ photo }) => {
    const { x, y, size } = CUTOUT
    return `<div class="pop-photo">${drawPhoto(photo)}</div><img src="${ROOT}cutouts/${photo}.webp" alt="" style="--x: ${x}; --y: ${y}; --size: ${size}" />`
}

const drawHome = () =>
    drawApp(
        `<div class="home-header"><img src="${LOGO}" alt="" />${ICONS.more}</div><div class="shelf">${LIBRARY.folders.map(drawFolder).join("")}</div>${LIBRARY.days.map(drawDay).join("")}<div class="bottom-bar"><div class="send">${ICONS.add}${TEXT.send}</div>${drawAvatar("bean-goose")}</div>`,
    )

const drawPost = ({ network, photo }) => POSTS[network](photo)
const withPost = (draw) => (options) => drawApp(`${drawPost(options)}<div class="scrim"></div>${draw(options)}`)

const UI = {
    icon: ({ name }) => ICONS[name],
    post: (options) => drawApp(drawPost(options)),
    saved: withPost(drawSheet),
    limit: withPost(drawLimitSheet),
    home: drawHome,
    shareList: drawShareList,
    actions: drawActionRow,
    album: drawAlbum,
    brand: drawBrand,
    pop: drawPop,
}
