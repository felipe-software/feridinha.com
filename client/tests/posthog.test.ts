import { describe, expect, test } from "bun:test"
import nextConfig from "../next.config"
import {
    POSTHOG_ALIAS_PATH,
    obfuscatePostHogUrl,
} from "@/config/posthog"

const decodeAlias = (alias: URL) => {
    const encodedPath = alias.pathname.split("/").at(-1)!
    return Buffer.from(encodedPath, "base64url").toString("utf8")
}

describe("PostHog request aliases", () => {
    test.each([
        "/faro/static/dead-clicks-autocapture.js?v=1.404.1",
        "/faro/static/recorder.js?v=1.404.1",
        "/faro/static/surveys.js?v=1.404.1",
        "/faro/array/phc_project/config.js",
        "/faro/i/v0/e/",
        "/faro/flags/?v=2&config=true",
        "/faro/s/",
    ])("hides and preserves %s", (path) => {
        const alias = obfuscatePostHogUrl(new URL(path, "https://feridinha.com"))

        expect(alias.pathname).toStartWith(`${POSTHOG_ALIAS_PATH}/`)
        expect(alias.pathname).not.toContain(new URL(path, alias).pathname.slice("/faro".length))
        expect(decodeAlias(alias)).toBe(path)
    })
})

describe("PostHog ingestion proxy", () => {
    test("preserves trailing slashes used by ingestion endpoints", () => {
        expect(nextConfig.skipTrailingSlashRedirect).toBe(true)
    })
})
