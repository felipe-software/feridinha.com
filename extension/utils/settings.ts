export type Settings = { autoCopy: boolean; autoDownload: boolean; autoOpen: boolean }

const DEFAULT_SETTINGS: Settings = { autoCopy: true, autoDownload: false, autoOpen: false }

export const getSettings = () => browser.storage.local.get<Settings>(DEFAULT_SETTINGS)

export const saveSettings = ({ autoCopy, autoDownload, autoOpen }: Settings) =>
    browser.storage.local.set({
        autoCopy: autoCopy !== false,
        autoDownload: autoDownload === true,
        autoOpen: autoOpen === true,
    })
