export const formatDuration = (duration: number) => {
    const seconds = Math.round(duration / 1000)
    return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`
}
