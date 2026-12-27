import { createStore } from "@/store/createStore"

const pendingLink = createStore<string | undefined>(() => undefined)

export const requestLogin = (link?: string) => pendingLink.set(link)

export const useLoginRequest = () => pendingLink.useValue((link) => link)
