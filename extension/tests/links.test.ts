import { expect, test } from "bun:test"
import { getInstagramLink, getRedditLink, getTikTokLink, getTweetLink } from "../utils/links"
import { toShortcode } from "../utils/mediaId"

test("normalizes tweet links", () => {
    expect(getTweetLink("/jack/status/20/photo/1")).toBe("https://x.com/jack/status/20")
    expect(getTweetLink("/jack/status/20", 2)).toBe("https://x.com/jack/status/20/photo/2")
    expect(getTweetLink("/jack")).toBeNull()
})

test("normalizes instagram links", () => {
    expect(getInstagramLink("/instagram/reel/DhTF1cXBg-z/")).toBe("https://www.instagram.com/reel/DhTF1cXBg-z/")
    expect(getInstagramLink("/p/DhTF1cXBg-z/c/123/")).toBe("https://www.instagram.com/p/DhTF1cXBg-z/")
    expect(getInstagramLink("/p/DhTF1cXBg-z/", 3)).toBe("https://www.instagram.com/p/DhTF1cXBg-z/?img_index=3")
    expect(getInstagramLink("/stories/some.user/123456/")).toBe("https://www.instagram.com/stories/some.user/123456/")
    expect(getInstagramLink("/stories/highlights/123456/")).toBeNull()
    expect(getInstagramLink("/reels/audio/123456/")).toBeNull()
})

test("normalizes tiktok and reddit links", () => {
    expect(getTikTokLink("/@some.user/video/6718335390845095173")).toBe(
        "https://www.tiktok.com/@some.user/video/6718335390845095173",
    )
    expect(getTikTokLink("/foryou")).toBeNull()
    expect(getRedditLink("/r/nba/comments/1ytloel/some_title/")).toBe("https://www.reddit.com/r/nba/comments/1ytloel/")
    expect(getRedditLink("/r/nba/comments/1ytloel/some_title/", 2)).toBe(
        "https://www.reddit.com/r/nba/comments/1ytloel/?img_index=2",
    )
    expect(getRedditLink("/user/someone/comments/1ytloel/some_title/")).toBeNull()
})

test("converts instagram media ids to shortcodes", () => {
    expect(toShortcode("4058613352006815667")).toBe("DhTF1cXBg-z")
})
