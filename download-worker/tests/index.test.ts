import { afterAll, beforeEach, describe, expect, spyOn, test } from "bun:test";
import worker from "../src/index";

const LARGE_FILE_SIZE = 6_000_000_000;
const SMALL_FILE_SIZE = 1_000;
const ETAG = '"file-v1"';
const FILE_SIZES: Record<string, number> = {
    "/bucket/large.mp4": LARGE_FILE_SIZE,
    "/bucket/small.zip": SMALL_FILE_SIZE,
};
const ERROR_STATUSES: Record<string, number> = {
    "/bucket/forbidden.zip": 403,
    "/bucket/broken.zip": 500,
};

const fileBytes = (start: number, end: number) =>
    Uint8Array.from({ length: end - start + 1 }, (_, index) => (start + index) % 251);

const parseRange = (range: string, size: number) => {
    const [, first, last] = range.match(/^bytes=(\d*)-(\d*)$/)!;
    if (!first) return { start: size - Number(last), end: size - 1 };
    return { start: Number(first), end: last ? Math.min(Number(last), size - 1) : size - 1 };
};

let storageRequests: Request[] = [];

const storage = Bun.serve({
    port: 0,
    fetch(request) {
        storageRequests.push(request);
        const { pathname, searchParams } = new URL(request.url);
        const errorStatus = ERROR_STATUSES[pathname];
        if (errorStatus) return new Response("<Error>storage details</Error>", { status: errorStatus });

        const size = FILE_SIZES[pathname];
        if (!size) return new Response("<Error>NoSuchKey</Error>", { status: 404 });

        const headers = new Headers({
            "accept-ranges": "bytes",
            "content-type": "video/mp4",
            etag: ETAG,
            "x-amz-request-id": "storage-internal-id",
        });
        const disposition = searchParams.get("response-content-disposition");
        if (disposition) headers.set("content-disposition", disposition);
        if (request.headers.get("if-none-match") === ETAG) return new Response(null, { status: 304, headers });

        const ifRange = request.headers.get("if-range");
        const range = !ifRange || ifRange === ETAG ? request.headers.get("range") : null;
        if (!range) return new Response(fileBytes(0, size - 1), { headers });

        const { start, end } = parseRange(range, size);
        if (start >= size) {
            return new Response("<Error>InvalidRange</Error>", {
                status: 416,
                headers: { "content-range": `bytes */${size}` },
            });
        }
        headers.set("content-range", `bytes ${start}-${end}/${size}`);
        return new Response(fileBytes(start, end), { status: 206, headers });
    },
});

const env = {
    S3_LARGE_REGION: "test-region",
    S3_LARGE_ENDPOINT: storage.url.origin,
    S3_LARGE_BUCKET: "bucket",
    S3_LARGE_ACCESS_KEY_ID: "test-key-id",
    S3_LARGE_SECRET_ACCESS_KEY: "test-secret",
};

const request = (path: string, init?: RequestInit) =>
    worker.fetch(new Request(`https://download.test${path}`, init), env);

beforeEach(() => {
    storageRequests = [];
});

afterAll(() => storage.stop(true));

describe("ranges", () => {
    test.each([
        ["first bytes", "bytes=0-99", 0, 99],
        ["middle", "bytes=1000000-1000099", 1_000_000, 1_000_099],
        ["above 2 GB", "bytes=2147483600-2147483700", 2_147_483_600, 2_147_483_700],
        ["above 4 GB", "bytes=4294967200-4294967400", 4_294_967_200, 4_294_967_400],
        ["resume until the end", "bytes=5999999900-", 5_999_999_900, 5_999_999_999],
        ["last bytes", "bytes=-100", 5_999_999_900, 5_999_999_999],
        ["end past the file", "bytes=5999999900-9999999999", 5_999_999_900, 5_999_999_999],
    ])("%s", async (_name, range, start, end) => {
        const response = await request("/large.mp4", { headers: { range } });

        expect(response.status).toBe(206);
        expect(response.headers.get("content-range")).toBe(`bytes ${start}-${end}/${LARGE_FILE_SIZE}`);
        expect(response.headers.get("content-length")).toBe(String(end - start + 1));
        expect(response.headers.get("accept-ranges")).toBe("bytes");
        expect(await response.bytes()).toEqual(fileBytes(start, end));
    });

    test("start past the file returns 416 with the file size", async () => {
        const response = await request("/large.mp4", { headers: { range: `bytes=${LARGE_FILE_SIZE}-` } });

        expect(response.status).toBe(416);
        expect(response.headers.get("content-range")).toBe(`bytes */${LARGE_FILE_SIZE}`);
        expect(await response.text()).toBe("");
    });

    test("resumes when the file did not change", async () => {
        const response = await request("/small.zip", { headers: { range: "bytes=500-", "if-range": ETAG } });

        expect(response.status).toBe(206);
        expect(await response.bytes()).toEqual(fileBytes(500, SMALL_FILE_SIZE - 1));
    });

    test("restarts from zero when the file changed", async () => {
        const response = await request("/small.zip", { headers: { range: "bytes=500-", "if-range": '"old"' } });

        expect(response.status).toBe(200);
        expect(await response.bytes()).toEqual(fileBytes(0, SMALL_FILE_SIZE - 1));
    });
});

describe("files", () => {
    test("returns the whole file with safe headers only", async () => {
        const response = await request("/small.zip");

        expect(response.status).toBe(200);
        expect(await response.bytes()).toEqual(fileBytes(0, SMALL_FILE_SIZE - 1));
        expect(response.headers.get("etag")).toBe(ETAG);
        expect(response.headers.get("cache-control")).toBe("no-transform");
        expect(response.headers.get("content-security-policy")).toBe("script-src 'none'");
        expect(response.headers.get("x-content-type-options")).toBe("nosniff");
        expect(response.headers.has("x-amz-request-id")).toBe(false);
    });

    test("returns 304 when the browser already has the file", async () => {
        const response = await request("/small.zip", { headers: { "if-none-match": ETAG } });

        expect(response.status).toBe(304);
        expect(response.headers.get("etag")).toBe(ETAG);
    });

    test("HEAD returns the size without a body", async () => {
        const response = await request("/small.zip", { method: "HEAD" });

        expect(storageRequests[0].method).toBe("HEAD");
        expect(response.status).toBe(200);
        expect(response.headers.get("content-length")).toBe(String(SMALL_FILE_SIZE));
        expect(await response.text()).toBe("");
    });

    test("?download names the file", async () => {
        const response = await request("/small.zip?download");

        expect(response.headers.get("content-disposition")).toBe('attachment; filename="small.zip"');
    });
});

describe("storage requests", () => {
    test("are signed and drop private client headers", async () => {
        await request("/small.zip", { headers: { cookie: "session=private", authorization: "Bearer private" } });

        const { headers } = storageRequests[0];
        expect(headers.get("authorization")).toStartWith("AWS4-HMAC-SHA256 Credential=test-key-id/");
        expect(headers.has("cookie")).toBe(false);
    });

    test("ignore unknown query parameters", async () => {
        await request("/small.zip?uploads&acl&versionId=1");

        expect(new URL(storageRequests[0].url).search).toBe("");
    });
});

describe("rejected requests", () => {
    test.each(["POST", "PUT", "DELETE"])("%s returns 405 without reaching the storage", async (method) => {
        const response = await request("/small.zip", { method });

        expect(response.status).toBe(405);
        expect(response.headers.get("allow")).toBe("GET, HEAD");
        expect(storageRequests).toHaveLength(0);
    });

    test.each(["/", "/small", "/folder/small.zip", "/folder%2Fsmall.zip", "/..%2Fsmall.zip"])(
        "%s returns 404 without reaching the storage",
        async (path) => {
            const response = await request(path);

            expect(response.status).toBe(404);
            expect(storageRequests).toHaveLength(0);
        },
    );

    test.each([
        ["/missing.zip", 404, 0],
        ["/forbidden.zip", 403, 1],
        ["/broken.zip", 500, 1],
    ])("%s returns %i without storage details", async (path, status, logCount) => {
        const consoleError = spyOn(console, "error").mockImplementation(() => {});
        const response = await request(path);

        expect(response.status).toBe(status);
        expect(await response.text()).toBe("");
        expect(consoleError).toHaveBeenCalledTimes(logCount);
        consoleError.mockRestore();
    });
});
