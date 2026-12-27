import { AwsClient } from "aws4fetch";

type Env = {
    S3_LARGE_REGION: string;
    S3_LARGE_ENDPOINT: string;
    S3_LARGE_BUCKET: string;
    S3_LARGE_ACCESS_KEY_ID: string;
    S3_LARGE_SECRET_ACCESS_KEY: string;
};

const FILE_PATH = /^\/[\w-]+\.\w+$/;
const FORWARDED_REQUEST_HEADERS = ["range", "if-range", "if-none-match", "if-modified-since"];
const FORWARDED_RESPONSE_HEADERS = [
    "accept-ranges",
    "content-disposition",
    "content-length",
    "content-range",
    "content-type",
    "etag",
    "last-modified",
];

const pickHeaders = (source: Headers, names: string[]) => {
    const picked = new Headers();
    for (const name of names) {
        const value = source.get(name);
        if (value) picked.set(name, value);
    }
    return picked;
};

const signFileRequest = (request: Request, env: Env) => {
    const { pathname, searchParams } = new URL(request.url);
    const fileUrl = new URL(`${env.S3_LARGE_ENDPOINT}/${env.S3_LARGE_BUCKET}${pathname}`);
    if (searchParams.has("download")) {
        fileUrl.searchParams.set("response-content-disposition", `attachment; filename="${pathname.slice(1)}"`);
    }

    const client = new AwsClient({
        accessKeyId: env.S3_LARGE_ACCESS_KEY_ID,
        secretAccessKey: env.S3_LARGE_SECRET_ACCESS_KEY,
        region: env.S3_LARGE_REGION,
        service: "s3",
    });
    return client.sign(fileUrl, { method: request.method });
};

export default {
    async fetch(request, env) {
        const isReadRequest = request.method === "GET" || request.method === "HEAD";
        if (!isReadRequest) return new Response(null, { status: 405, headers: { allow: "GET, HEAD" } });

        const isFilePath = FILE_PATH.test(new URL(request.url).pathname);
        if (!isFilePath) return new Response(null, { status: 404 });

        const signedRequest = await signFileRequest(request, env);
        const headers = new Headers(signedRequest.headers);
        pickHeaders(request.headers, FORWARDED_REQUEST_HEADERS).forEach((value, name) => headers.set(name, value));
        const file = await fetch(signedRequest.url, { method: request.method, headers, cache: "no-store" });

        const responseHeaders = pickHeaders(file.headers, FORWARDED_RESPONSE_HEADERS);
        responseHeaders.set("cache-control", "no-transform");
        responseHeaders.set("content-security-policy", "script-src 'none'");
        responseHeaders.set("x-content-type-options", "nosniff");

        const hasFileBody = file.ok || file.status === 304;
        if (hasFileBody) return new Response(file.body, { status: file.status, headers: responseHeaders });

        await file.body?.cancel();
        const contentRange = file.headers.get("content-range");
        const errorHeaders = contentRange ? { "content-range": contentRange } : undefined;
        if (file.status >= 500 || file.status === 403) console.error("Backblaze recusou o arquivo", file.status);
        return new Response(null, { status: file.status, headers: errorHeaders });
    },
} satisfies ExportedHandler<Env>;
