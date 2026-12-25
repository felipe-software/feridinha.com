export const getTweetLink = (path: string) => {
    const match = path.match(/\/(\w+)\/status\/(\d+)/)
    return match ? `https://x.com/${match[1]}/status/${match[2]}` : null
}

export const getInstagramLink = (path: string) => {
    const post = path.match(/\/(p|reels?)\/([\w-]{8,})/)
    if (post) return `https://www.instagram.com/${post[1]}/${post[2]}/`

    const story = path.match(/^\/stories\/(?!highlights\/)([\w.]+)\/+(\d+)/)
    return story ? `https://www.instagram.com/stories/${story[1]}/${story[2]}/` : null
}

export const getTikTokLink = (path: string) => {
    const match = path.match(/^\/@([\w.]+)\/video\/(\d+)/)
    return match ? `https://www.tiktok.com/@${match[1]}/video/${match[2]}` : null
}

export const getRedditLink = (path: string) => {
    const match = path.match(/^\/r\/(\w+)\/comments\/(\w+)/)
    return match ? `https://www.reddit.com/r/${match[1]}/comments/${match[2]}/` : null
}
