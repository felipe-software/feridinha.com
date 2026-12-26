import { deleteItemAsync, getItemAsync, setItemAsync } from "expo-secure-store"

const TOKEN_KEY = "token"

export const getToken = () => getItemAsync(TOKEN_KEY).catch(() => null)
export const saveToken = (token: string) => setItemAsync(TOKEN_KEY, token)
export const clearToken = () => deleteItemAsync(TOKEN_KEY)
