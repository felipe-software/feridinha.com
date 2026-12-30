type MessageTree = { [key: string]: string | MessageTree }

export const mergeMessages = <T extends MessageTree>(messages: T, overrides: MessageTree): T => {
    const merged: MessageTree = { ...messages }

    for (const [key, override] of Object.entries(overrides)) {
        const current = merged[key]
        const isNested = typeof override === "object" && typeof current === "object"
        merged[key] = isNested ? mergeMessages(current, override) : override
    }

    return merged as T
}
