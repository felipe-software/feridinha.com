import env from "@/config/env";

const CACHE_MS = 15_000;
const LIKES_QUERY = `
    SELECT name, countIf(last_event = 'highlight_liked') AS likes
    FROM (
        SELECT properties.name AS name, person_id, argMax(event, timestamp) AS last_event
        FROM events
        WHERE event IN ('highlight_liked', 'highlight_unliked') AND timestamp > now() - INTERVAL 30 DAY
        GROUP BY name, person_id
    )
    GROUP BY name
    ORDER BY likes DESC
    LIMIT 100
`;

let cachedLikes: Record<string, number> = {};
let cacheExpiresAt = 0;

export const getHighlightLikes = async () => {
    if (Date.now() < cacheExpiresAt) return cachedLikes;

    const response = await fetch(`${env.POSTHOG_HOST}/api/projects/${env.POSTHOG_PROJECT_ID}/query/`, {
        method: "POST",
        headers: {
            Authorization: `Bearer ${env.POSTHOG_PERSONAL_API_KEY}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            query: { kind: "HogQLQuery", query: LIKES_QUERY },
            refresh: "force_blocking",
        }),
    });
    if (!response.ok) throw new Error(`PostHog answered ${response.status} to the likes query`);

    const { results } = (await response.json()) as { results: [string, number][] };
    cachedLikes = Object.fromEntries(results);
    cacheExpiresAt = Date.now() + CACHE_MS;
    return cachedLikes;
};
