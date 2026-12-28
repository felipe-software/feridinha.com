const POSTHOG_HOST = process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://us.posthog.com"
const POSTHOG_PROJECT_ID = 120491
const CACHE_SECONDS = 60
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
`

export const GET = async () => {
    const response = await fetch(`${POSTHOG_HOST}/api/projects/${POSTHOG_PROJECT_ID}/query/`, {
        method: "POST",
        headers: {
            Authorization: `Bearer ${process.env.POSTHOG_PERSONAL_API_KEY}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ query: { kind: "HogQLQuery", query: LIKES_QUERY } }),
        next: { revalidate: CACHE_SECONDS },
    })
    if (!response.ok) return Response.json(null, { status: 502 })

    const { results } = (await response.json()) as { results: [string, number][] }
    return Response.json(Object.fromEntries(results))
}
