import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { baseURL } from "./setup";
import { createTestUser, deleteTestUser, type TestUser } from "./helpers";
import achievements from "@/handlers/achievements";
import constants from "@/constants";
import database from "@/services/database";
import { ExternalImportError, externalPostImporter } from "@/services/external-post/importer";
import { SafeFetchError } from "@/services/external-post/safeFetchExternal";
import { s3Service } from "@/services/s3";
import uploadUtils from "@/utils/upload";
import { UserRole } from "@prisma/client";

const createdUploads: string[] = [];
let testUser: TestUser;

interface LinkUploadResponse {
    success: boolean;
    code: string;
    filename: string;
    delete: string;
    mimeType: string;
    size: number;
    sourcePlatform: string;
}

const originals = {
    importPost: externalPostImporter.importPost,
    uploadFile: s3Service.uploadFile,
    stripMetadata: uploadUtils.stripMetadata,
    handleAchievement: achievements.handleUpdate,
};

beforeAll(async () => {
    testUser = await createTestUser("external-upload");
});

afterAll(async () => {
    externalPostImporter.importPost = originals.importPost;
    s3Service.uploadFile = originals.uploadFile;
    uploadUtils.stripMetadata = originals.stripMetadata;
    achievements.handleUpdate = originals.handleAchievement;
    await database.upload.deleteMany({ where: { name: { in: createdUploads } } });
    await deleteTestUser(testUser.id);
});

const stubSuccessfulPipeline = (onLimit: (limit: number) => void = () => {}) => {
    externalPostImporter.importPost = async (_link, _platform, limit = 0) => {
        onLimit(limit);
        return {
            parsed: { contentUrl: "https://offload.tnktok.com/video.mp4", contentType: "VIDEO" },
            media: { body: Buffer.from("video"), contentType: "video/mp4", extension: "mp4", size: 5 },
            sourceHost: "www.tnktok.com",
        };
    };
    uploadUtils.stripMetadata = async () => true;
    s3Service.uploadFile = async ({ to }) => {
        expect(to).not.toStartWith("mural/");
        return true;
    };
};

describe("POST /upload/link", () => {
    test("validates the request and rejects unsupported platforms", async () => {
        const empty = await fetch(`${baseURL}/upload/link`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({}),
        });
        expect(empty.status).toBe(422);

        const invalid = await fetch(`${baseURL}/upload/link`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ link: "not-a-url" }),
        });
        expect(invalid.status).toBe(422);

        const unsupported = await fetch(`${baseURL}/upload/link`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ link: "https://example.com/post/1" }),
        });
        expect(unsupported.status).toBe(400);
        expect(((await unsupported.json()) as { code: string }).code).toBe("link_platform_unknown");
    });

    test("imports anonymously using the 15 MB limit and persists a normal upload", async () => {
        let receivedLimit = 0;
        stubSuccessfulPipeline((limit) => (receivedLimit = limit));

        const response = await fetch(`${baseURL}/upload/link`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ link: "https://www.tiktok.com/@user/video/123" }),
        });
        const json = (await response.json()) as LinkUploadResponse;
        expect(response.status).toBe(200);
        expect(json).toMatchObject({
            success: true,
            code: "new_upload_created",
            mimeType: "video/mp4",
            size: 5,
            sourcePlatform: "tiktok",
        });
        expect(receivedLimit).toBe(constants.upload.fileLimitPerRole[UserRole.ANONYMOUS]);
        createdUploads.push(json.filename);

        const saved = await database.upload.findUniqueOrThrow({ where: { name: json.filename } });
        expect(saved).toMatchObject({
            size: 5,
            mimeType: "video/mp4",
            userId: null,
            origin: "TIKTOK",
            originRawUrl: "https://www.tiktok.com/@user/video/123",
        });
        expect(json.delete).toContain(saved.deleteCode);
    });

    test("uses the authenticated limit and counts the import as an upload achievement event", async () => {
        let receivedLimit = 0;
        let achievementSize = 0;
        stubSuccessfulPipeline((limit) => (receivedLimit = limit));
        achievements.handleUpdate = (async (
            _user: Parameters<typeof originals.handleAchievement>[0],
            metadata: Parameters<typeof originals.handleAchievement>[1],
        ) => {
            if (metadata.context === "upload") achievementSize = metadata.uploadSize;
            return [];
        }) as never;

        const response = await fetch(`${baseURL}/upload/link`, {
            method: "POST",
            headers: { "Content-Type": "application/json", Authorization: testUser.token },
            body: JSON.stringify({ link: "https://www.tiktok.com/@user/video/456" }),
        });
        const json = (await response.json()) as LinkUploadResponse;
        expect(response.status).toBe(200);
        expect(receivedLimit).toBe(constants.upload.fileLimitPerRole[UserRole.USER]);
        expect(achievementSize).toBe(5);
        createdUploads.push(json.filename);
        expect((await database.upload.findUniqueOrThrow({ where: { name: json.filename } })).userId).toBe(testUser.id);
    });

    test.each([
        ["resolve", new SafeFetchError("timeout"), 502, "external_link_fetch_failed"],
        ["parse", new Error("no media"), 422, "external_link_parse_failed"],
        ["download", new SafeFetchError("body_too_large"), 413, "max_file_size_reached"],
        ["download", new Error("Unsupported external content type"), 415, "external_content_type_unsupported"],
        ["download", new SafeFetchError("video_unavailable"), 502, "external_link_fetch_failed"],
    ] as const)("maps %s failure %p to a public upload error", async (stage, cause, status, code) => {
        externalPostImporter.importPost = async () => Promise.reject(new ExternalImportError(stage, cause));
        const response = await fetch(`${baseURL}/upload/link`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ link: "https://www.tiktok.com/@user/video/789" }),
        });
        expect(response.status).toBe(status);
        expect(((await response.json()) as { code: string }).code).toBe(code);
    });
});
