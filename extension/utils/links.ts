export const getTweetLink = (path: string, mediaIndex?: number) => {
    const match = path.match(/\/(\w+)\/status\/(\d+)/)
    if (!match) return null
    return `https://x.com/${match[1]}/status/${match[2]}${mediaIndex ? `/photo/${mediaIndex}` : ""}`
}

const getIndexQuery = (mediaIndex?: number) => (mediaIndex ? `?img_index=${mediaIndex}` : "")

export const getInstagramLink = (path: string, mediaIndex?: number) => {
    const post = path.match(/\/(p|reels?)\/([\w-]{8,})/)
    if (post) return `https://www.instagram.com/${post[1]}/${post[2]}/${getIndexQuery(mediaIndex)}`

    const story = path.match(/^\/stories\/(?!highlights\/)([\w.]+)\/+(\d+)/)
    return story ? `https://www.instagram.com/stories/${story[1]}/${story[2]}/` : null
}

export const getTikTokLink = (path: string) => {
    const match = path.match(/^\/@([\w.]+)\/video\/(\d+)/)
    return match ? `https://www.tiktok.com/@${match[1]}/video/${match[2]}` : null
}

export const getRedditLink = (path: string, mediaIndex?: number) => {
    const match = path.match(/^\/r\/(\w+)\/comments\/(\w+)/)
    if (!match) return null
    return `https://www.reddit.com/r/${match[1]}/comments/${match[2]}/${getIndexQuery(mediaIndex)}`
}
