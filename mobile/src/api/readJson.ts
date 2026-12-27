type ApiResponse = Awaited<ReturnType<typeof fetch>>

export const readJson = async <T>(response: ApiResponse): Promise<T> => JSON.parse(await response.text())
