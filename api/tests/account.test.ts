import { afterAll, beforeEach, describe, expect, test } from "bun:test";
import env from "@/config/env";
import { deletePendingFiles } from "@/services/account/files";
import database from "@/services/database";
import { s3Service } from "@/services/s3";
import { createTestMuralPost, createTestUpload, createTestUser, deleteTestUser, type TestUser } from "./helpers";
import { baseURL } from "./setup";

const uploadNames: string[] = [];
const survivorIds: string[] = [];
const originalUploadFile = s3Service.uploadFile;
let replacedFiles: string[] = [];

const deleteAccount = (headers: Record<string, string> = {}) =>
    fetch(`${baseURL}/account`, { method: "DELETE", headers });

const waitForFiles = async () => {
    for (let attempt = 0; attempt < 50; attempt += 1) {
        if (!(await database.pendingFileDeletion.count())) return;
        await Bun.sleep(20);
    }
};

const createUpload = async (user: TestUser) => {
    const upload = await createTestUpload(user.id);
    uploadNames.push(upload.name);
    return upload;
};

beforeEach(() => {
    replacedFiles = [];
    s3Service.uploadFile = async ({ to }) => {
        replacedFiles.push(to);
        return true;
    };
});

afterAll(async () => {
    s3Service.uploadFile = originalUploadFile;
    await database.upload.deleteMany({ where: { name: { in: uploadNames } } });
    for (const id of survivorIds) await deleteTestUser(id);
});

describe("DELETE /account", () => {
    test("exige uma sessão", async () => {
        const user = await createTestUser("account-key");
        survivorIds.push(user.id);
        const { secret } = await database.apiKey.create({
            data: { name: "key", secret: crypto.randomUUID(), userId: user.id },
        });

        expect((await deleteAccount()).status).toBe(401);
        const response = await deleteAccount({ token: secret });
        expect(response.status).toBe(403);
        expect(((await response.json()) as { code: string }).code).toBe("session_required");
        expect(await database.user.count({ where: { id: user.id } })).toBe(1);
    });

    test("apaga a conta e tudo ligado a ela, sem tocar nas outras", async () => {
        const user = await createTestUser("account-deleted");
        const other = await createTestUser("account-kept");
        survivorIds.push(other.id);
        const upload = await createUpload(user);
        const otherUpload = await createUpload(other);
        await database.album.create({
            data: {
                id: crypto.randomUUID(),
                name: "album",
                userId: user.id,
                uploads: { connect: [{ name: upload.name }, { name: otherUpload.name }] },
            },
        });
        await database.apiKey.create({ data: { name: "key", secret: crypto.randomUUID(), userId: user.id } });
        await database.review.create({ data: { content: "review", userId: user.id } });

        const post = await createTestMuralPost(user.id);
        const muralFile = `mural/${post.id}_1.png`;
        await database.muralPost.update({
            where: { id: post.id },
            data: { processedContent: `${env.S3_RESULT_URL}/${muralFile}` },
        });
        const upvoted = await createTestMuralPost(other.id, { upvotes: 5, approvedById: user.id });
        const downvoted = await createTestMuralPost(other.id, { upvotes: 5 });
        await database.muralPostVote.createMany({
            data: [
                { userId: user.id, postId: upvoted.id, vote: "up" },
                { userId: user.id, postId: downvoted.id, vote: "down" },
                { userId: other.id, postId: post.id, vote: "up" },
            ],
        });

        const response = await deleteAccount({ Authorization: `Bearer ${user.token}` });
        expect(response.status).toBe(200);
        expect(((await response.json()) as { code: string }).code).toBe("account_deleted");
        await waitForFiles();

        expect(await database.user.findUnique({ where: { id: user.id } })).toBeNull();
        expect(await database.album.count({ where: { userId: user.id } })).toBe(0);
        expect(await database.muralPost.count({ where: { userId: user.id } })).toBe(0);
        expect(await database.upload.findUnique({ where: { name: upload.name } })).toMatchObject({
            userId: null,
            deletedAt: expect.any(Date),
        });
        expect(replacedFiles.sort()).toEqual([upload.name, muralFile].sort());

        expect(await database.upload.findUnique({ where: { name: otherUpload.name } })).toMatchObject({
            userId: other.id,
            albumId: null,
            deletedAt: null,
        });
        expect(await database.muralPost.findUnique({ where: { id: upvoted.id } })).toMatchObject({
            upvotes: 4,
            approvedById: null,
        });
        expect((await database.muralPost.findUnique({ where: { id: downvoted.id } }))?.upvotes).toBe(6);
        expect((await deleteAccount({ Authorization: `Bearer ${user.token}` })).status).toBe(401);
    });

    test("o arquivo que falhou continua na fila e é apagado depois", async () => {
        await database.pendingFileDeletion.create({ data: { name: "failed.png" } });
        const replaceFile = s3Service.uploadFile;
        s3Service.uploadFile = async () => Promise.reject(new Error("s3 failed"));
        await deletePendingFiles();
        expect(await database.pendingFileDeletion.count()).toBe(1);

        s3Service.uploadFile = replaceFile;
        await deletePendingFiles();
        expect(replacedFiles).toEqual(["failed.png"]);
        expect(await database.pendingFileDeletion.count()).toBe(0);
    });
});
