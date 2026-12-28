import { POSTHOG_PROXY_PATH } from "@/config/posthog"
import { NextRequest } from "next/server"

const POSTHOG_API_HOST = "https://us.i.posthog.com"
const POSTHOG_ASSET_HOST = "https://us-assets.i.posthog.com"
const POSTHOG_ASSET_PATHS = /^\/(static|array)\//
const POSTHOG_API_PATHS =
    /^\/(e|i|s|flags|api\/(surveys|early_access_features|web_experiments|conversations))\//
const FORWARDED_REQUEST_HEADERS = ["accept", "content-type", "user-agent"] as const
const FORWARDED_RESPONSE_HEADERS = [
    "cache-control",
    "content-type",
    "etag",
    "last-modified",
    "retry-after",
] as const

const getUpstreamUrl = (encodedPath: string, visibleParams: URLSearchParams) => {
    const decodedPath = Buffer.from(encodedPath, "base64url").toString("utf8")
    if (!decodedPath.startsWith(`${POSTHOG_PROXY_PATH}/`)) return null

    const url = new URL(POSTHOG_API_HOST + decodedPath.slice(POSTHOG_PROXY_PATH.length))
    visibleParams.forEach((value, key) => url.searchParams.set(key, value))

    if (POSTHOG_API_PATHS.test(url.pathname)) return url
    if (POSTHOG_ASSET_PATHS.test(url.pathname)) {
        return new URL(url.pathname + url.search, POSTHOG_ASSET_HOST)
    }
    return null
}

const getUpstreamHeaders = (requestHeaders: Headers) => {
    const headers = new Headers()

    for (const header of FORWARDED_REQUEST_HEADERS) {
        const value = requestHeaders.get(header)
        if (value) headers.set(header, value)
    }

    const visitorIp = requestHeaders.get("cf-connecting-ip") ?? requestHeaders.get("x-forwarded-for")
    if (visitorIp) headers.set("x-forwarded-for", visitorIp)

    return headers
}

const forwardToPostHog = async (
    request: NextRequest,
    { params }: { params: Promise<{ path: string }> },
) => {
    const { path } = await params
    const upstreamUrl = getUpstreamUrl(path, request.nextUrl.searchParams)

    if (!upstreamUrl) {
        return new Response("Invalid path", { status: 400 })
    }

    const upstreamResponse = await fetch(upstreamUrl, {
        method: request.method,
        headers: getUpstreamHeaders(request.headers),
        body: request.body && (await request.arrayBuffer()),
    })
    const responseHeaders = new Headers()

    for (const header of FORWARDED_RESPONSE_HEADERS) {
        const value = upstreamResponse.headers.get(header)
        if (value) responseHeaders.set(header, value)
    }

    return new Response(upstreamResponse.body, {
        status: upstreamResponse.status,
        statusText: upstreamResponse.statusText,
        headers: responseHeaders,
    })
}

export { forwardToPostHog as GET, forwardToPostHog as POST }
