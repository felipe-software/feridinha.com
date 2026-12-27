import { myEnv } from "@/config/env";
import database from "@/services/database";
import { Prisma } from "@prisma/client";

const TRANSACTION_TIMEOUT_MS = 30_000;
const CDN_PREFIX = `${myEnv.S3_RESULT_URL}/`;

const queueFiles = async (tx: Prisma.TransactionClient, userId: string) => {
    await tx.$executeRaw(
        Prisma.sql`
            INSERT INTO "PendingFileDeletion" ("name")
            SELECT "name" FROM "Upload" WHERE "userId" = ${userId} AND "deletedAt" IS NULL
            ON CONFLICT DO NOTHING
        `,
    );
    const posts = await tx.muralPost.findMany({
        where: { userId, processedContent: { startsWith: CDN_PREFIX } },
        select: { processedContent: true },
    });
    await tx.pendingFileDeletion.createMany({
        data: posts.map(({ processedContent }) => ({ name: processedContent!.slice(CDN_PREFIX.length) })),
        skipDuplicates: true,
    });
};

const deleteUploads = async (tx: Prisma.TransactionClient, userId: string) => {
    await tx.upload.updateMany({ where: { userId, deletedAt: null }, data: { deletedAt: new Date() } });
    // The rows stay so that nobody gets the name of a deleted file.
    await tx.upload.updateMany({
        where: { userId },
        data: { userId: null, albumId: null, description: null, userAgent: null, originRawUrl: null },
    });
    await tx.album.deleteMany({ where: { userId } });
};

const deleteMuralActivity = async (tx: Prisma.TransactionClient, userId: string) => {
    await tx.$executeRaw(
        Prisma.sql`
            UPDATE "MuralPost" AS post
            SET "upvotes" = post."upvotes" - CASE WHEN vote."vote" = 'up' THEN 1 ELSE -1 END
            FROM "MuralPostVote" AS vote
            WHERE vote."userId" = ${userId} AND vote."postId" = post."id"
        `,
    );
    await tx.muralPostVote.deleteMany({ where: { OR: [{ userId }, { post: { userId } }] } });
    await tx.muralPost.deleteMany({ where: { userId } });
};

const removeFromLists = async (tx: Prisma.TransactionClient, userId: string) => {
    await tx.$executeRaw(
        Prisma.sql`
            UPDATE "Achievement" SET "usersIds" = array_remove("usersIds", ${userId})
            WHERE ${userId} = ANY("usersIds")
        `,
    );
    await tx.$executeRaw(
        Prisma.sql`
            UPDATE "MuralCommunity"
            SET "moderatorIds" = array_remove("moderatorIds", ${userId}),
                "memberIds" = array_remove("memberIds", ${userId})
            WHERE ${userId} = ANY("moderatorIds") OR ${userId} = ANY("memberIds")
        `,
    );
};

export const deleteAccount = (userId: string) =>
    database.$transaction(
        async (tx) => {
            await tx.$queryRaw(Prisma.sql`SELECT "id" FROM "User" WHERE "id" = ${userId} FOR UPDATE`);
            await queueFiles(tx, userId);
            await deleteUploads(tx, userId);
            await deleteMuralActivity(tx, userId);
            await removeFromLists(tx, userId);
            await tx.apiKey.deleteMany({ where: { userId } });
            await tx.review.deleteMany({ where: { userId } });
            await tx.user.deleteMany({ where: { id: userId } });
        },
        { timeout: TRANSACTION_TIMEOUT_MS },
    );
