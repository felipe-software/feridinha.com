import { Vault } from "app-device"

const TOKEN_KEY = "token"

export const hasToken = () => Vault.has(TOKEN_KEY)
export const getToken = () => Vault.read(TOKEN_KEY)
export const saveToken = (token: string) => Vault.write(TOKEN_KEY, token)
export const clearToken = () => Vault.remove(TOKEN_KEY)
