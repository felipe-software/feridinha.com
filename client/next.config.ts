import type { NextConfig } from "next"
import createNextIntlPlugin from "next-intl/plugin"
import path from "node:path"
import { POSTHOG_PROXY_PATH } from "./src/config/posthog"
import { SEO_REDIRECTS } from "./src/config/seoRedirects"

const nextConfig: NextConfig = {
    reactStrictMode: true,
    turbopack: { root: path.join(__dirname, "..") },
    // PostHog ingestion paths include a trailing slash. Avoid redirecting replay
    // payloads before the reverse proxy forwards them upstream.
    skipTrailingSlashRedirect: true,
    typescript: {
        ignoreBuildErrors: true,
    },
    compiler: {
        styledComponents: true,
    },

    images: {
        unoptimized: true,
        remotePatterns: [
            { hostname: "c.feridinha.com" },
            { hostname: "f.feridinha.com" },
            { hostname: "feridinha.com" },
            { hostname: "c.thelittlef.com" },
            { hostname: "f.thelittlef.com" },
            { hostname: "thelittlef.com" },
        ],
    },
    async rewrites() {
        return {
            afterFiles: [
                {
                    source: `${POSTHOG_PROXY_PATH}/static/:path*`,
                    destination: "https://us-assets.i.posthog.com/static/:path*",
                },
                {
                    source: `${POSTHOG_PROXY_PATH}/array/:path*`,
                    destination: "https://us-assets.i.posthog.com/array/:path*",
                },
            ],
            fallback: [
                {
                    source: `${POSTHOG_PROXY_PATH}/:path*`,
                    destination: "https://us.i.posthog.com/:path*",
                },
            ],
        }
    },
    async redirects() {
        return [...SEO_REDIRECTS]
    },
}

const withNextIntl = createNextIntlPlugin()

export default withNextIntl(nextConfig)
