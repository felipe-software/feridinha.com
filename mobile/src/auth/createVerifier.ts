import { Device } from "app-device"

export const createVerifier = () => Device.randomUUID() + Device.randomUUID()
