const localFiles = new Map<string, string>()

export const keepLocalFile = (name: string, uri: string) => localFiles.set(name, uri)
export const getLocalFile = (name: string) => localFiles.get(name)
