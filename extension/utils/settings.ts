export type Settings = { autoDownload: boolean; autoOpen: boolean }

const DEFAULT_SETTINGS: Settings = { autoDownload: false, autoOpen: false }

export const getSettings = () => browser.storage.local.get<Settings>(DEFAULT_SETTINGS)

export const saveSettings = ({ autoDownload, autoOpen }: Settings) =>
    browser.storage.local.set({ autoDownload: autoDownload === true, autoOpen: autoOpen === true })
