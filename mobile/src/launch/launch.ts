import { Device } from "app-device"
import { requestLogin } from "@/auth/loginRequest"
import { createStore } from "@/store/createStore"

const launch = createStore(Device.getLaunch)

const receiveLaunch = () => {
    const next = Device.getLaunch()
    if (next?.loginLink) requestLogin(next.loginLink)
    launch.set(next)
}

export const startLaunches = () => {
    receiveLaunch()
    Device.setOnLaunch(receiveLaunch)
}

export const leaveSheet = () => {
    launch.set(undefined)
    Device.leave()
}

export const useLaunch = launch.useState
