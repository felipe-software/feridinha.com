import { myEnv } from "@/config/env";
import database from "@/services/database";
import { Prisma } from "@prisma/client";

const TRANSACTION_TIMEOUT_MS = 30_000;
const CDN_PREFIX = `${myEnv.S3_RESULT_URL}/`;
const DELETED_USER_IMAGE = new URL("/icon.png", myEnv.CLIENT_URL).toString();
const DELETED_USER_COLOR = "#ffffff";

const findFiles = async (tx: Prisma.TransactionClient, userId: string) => {
    const uploads = await tx.upload.findMany({ where: { userId, deletedAt: null }, select: { name: true } });
    const posts = await tx.muralPost.findMany({
        where: { userId, processedContent: { startsWith: CDN_PREFIX } },
        select: { processedContent: true },
    });
    const uploadNames = uploads.map(({ name }) => name);
    const muralNames = posts.map(({ processedContent }) => processedContent!.slice(CDN_PREFIX.length));
    return [...new Set([...uploadNames, ...muralNames])];
};

const lockActiveUser = async (tx: Prisma.TransactionClient, userId: string) => {
    const users = await tx.$queryRaw<{ id: string }[]>(
        Prisma.sql`SELECT "id" FROM "User" WHERE "id" = ${userId} AND "deletedAt" IS NULL FOR UPDATE`,
    );
    return users.length > 0;
};

const nextDeletedUserName = async (tx: Prisma.TransactionClient) => {
    await tx.$executeRaw(Prisma.sql`SELECT pg_advisory_xact_lock(hashtext('deleted-user-name'))`);
    const deletedUsers = await tx.user.count({ where: { deletedAt: { not: null } } });
    return `Deleted user ${deletedUsers + 1}`;
};

export const deleteAccount = (userId: string) =>
    database.$transaction(
        async (tx) => {
            if (!(await lockActiveUser(tx, userId))) return null;

            const files = await findFiles(tx, userId);
            const name = await nextDeletedUserName(tx);
            await tx.oAuthAccount.deleteMany({ where: { userId } });
            await tx.apiKey.deleteMany({ where: { userId } });
            await tx.review.deleteMany({ where: { userId } });
            await tx.highlightSuggestion.deleteMany({ where: { upload: { userId } } });
            await tx.user.update({
                where: { id: userId },
                data: {
                    name,
                    profileImage: DELETED_USER_IMAGE,
                    color: DELETED_USER_COLOR,
                    twitchId: null,
                    primaryOAuthProvider: null,
                    sessions: [],
                    deletedAt: new Date(),
                },
            });
            return { name, files };
        },
        { timeout: TRANSACTION_TIMEOUT_MS },
    );
