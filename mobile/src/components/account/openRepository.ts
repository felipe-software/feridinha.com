import { Device } from "app-device"

export const openRepository = (repository: string) => Device.openUrl(`https://github.com/${repository}`)
