import { afterAll, beforeEach, describe, expect, test } from "bun:test";
import env from "@/config/env";
import database from "@/services/database";
import posthog from "@/services/posthog";
import { createTestMuralPost, createTestUpload, createTestUser, deleteTestUser, type TestUser } from "./helpers";
import { baseURL } from "./setup";

const uploadNames: string[] = [];
const survivorIds: string[] = [];
const originalCapture = posthog.capture;
let capturedEvents: Array<{ distinctId: string; event: string; properties?: Record<string, unknown> }> = [];

const deleteAccount = (headers: Record<string, string> = {}) =>
    fetch(`${baseURL}/account`, { method: "DELETE", headers });

const createUpload = async (user: TestUser) => {
    const upload = await createTestUpload(user.id);
    uploadNames.push(upload.name);
    return upload;
};

beforeEach(() => {
    capturedEvents = [];
    posthog.capture = (distinctId, event, properties) => {
        capturedEvents.push({ distinctId, event, properties });
    };
});

afterAll(async () => {
    posthog.capture = originalCapture;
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
        expect(capturedEvents).toEqual([]);
        expect(await database.user.count({ where: { id: user.id } })).toBe(1);
    });

    test("tira os dados pessoais e mantém o resto ligado ao usuário", async () => {
        const user = await createTestUser("account-deleted");
        const other = await createTestUser("account-kept");
        survivorIds.push(user.id, other.id);
        await database.oAuthAccount.create({
            data: { userId: user.id, provider: "GOOGLE", providerAccountId: crypto.randomUUID(), displayName: "Nome" },
        });
        const upload = await createUpload(user);
        const otherUpload = await createUpload(other);
        const album = await database.album.create({
            data: { id: crypto.randomUUID(), name: "album", userId: user.id, uploads: { connect: { name: upload.name } } },
        });
        await database.apiKey.create({ data: { name: "key", secret: crypto.randomUUID(), userId: user.id } });
        await database.review.create({ data: { content: "review", userId: user.id } });
        const post = await createTestMuralPost(user.id);
        const muralFile = `mural/${post.id}_1.png`;
        await database.muralPost.update({
            where: { id: post.id },
            data: { processedContent: `${env.S3_RESULT_URL}/${muralFile}` },
        });
        const deletedUsers = await database.user.count({ where: { deletedAt: { not: null } } });
        const deletedName = `Deleted user ${deletedUsers + 1}`;

        const response = await deleteAccount({ Authorization: `Bearer ${user.token}` });
        expect(response.status).toBe(200);
        expect(((await response.json()) as { code: string }).code).toBe("account_deleted");

        expect(await database.user.findUnique({ where: { id: user.id } })).toMatchObject({
            name: deletedName,
            profileImage: `${new URL("/icon.png", env.CLIENT_URL)}`,
            twitchId: null,
            primaryOAuthProvider: null,
            sessions: [],
            deletedAt: expect.any(Date),
        });
        expect(await database.oAuthAccount.count({ where: { userId: user.id } })).toBe(0);
        expect(await database.apiKey.count({ where: { userId: user.id } })).toBe(0);
        expect(await database.review.count({ where: { userId: user.id } })).toBe(0);

        expect(await database.upload.findUnique({ where: { name: upload.name } })).toMatchObject({
            userId: user.id,
            albumId: album.id,
            deletedAt: null,
        });
        expect(await database.muralPost.count({ where: { userId: user.id } })).toBe(1);
        expect(capturedEvents).toEqual([
            {
                distinctId: user.id,
                event: "account_deleted",
                properties: {
                    deleted_name: deletedName,
                    file_count: 2,
                    files: [upload.name, muralFile],
                    site: "feridinha",
                },
            },
        ]);

        expect((await database.user.findUnique({ where: { id: other.id } }))?.deletedAt).toBeNull();
        expect(await database.upload.findUnique({ where: { name: otherUpload.name } })).toMatchObject({
            userId: other.id,
        });
        expect((await deleteAccount({ Authorization: `Bearer ${user.token}` })).status).toBe(401);
    });

    test("contas excluídas ao mesmo tempo recebem nomes diferentes", async () => {
        const users = await Promise.all(["account-a", "account-b", "account-c"].map((name) => createTestUser(name)));
        const ids = users.map(({ id }) => id);
        survivorIds.push(...ids);
        await Promise.all(users.map(({ token }) => deleteAccount({ Authorization: `Bearer ${token}` })));
        const deleted = await database.user.findMany({ where: { id: { in: ids } }, select: { name: true } });
        expect(new Set(deleted.map(({ name }) => name)).size).toBe(3);
        expect(deleted.every(({ name }) => /^Deleted user \d+$/.test(name))).toBe(true);
    });
});
