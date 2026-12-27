import logger from "@/config/logger";
import database from "@/services/database";
import { getLargeLimits } from "@/services/gg";
import { multipartService } from "@/services/multipart";
import { isLargeStorageEnabled, s3Service } from "@/services/s3";
import { tryP } from "@/utils/promises";
import uploadUtils from "@/utils/upload";
import type { PendingLargeUpload, User } from "@prisma/client";

const STALE_AFTER_MS = 30 * 60 * 1000;
export const PART_SIZE = 20 * 1024 * 1024;

type StorageOwner = Pick<User, "id" | "role" | "ggUntil">;

const getUsedStorage = async (userId: string) => {
    const [saved, pending] = await Promise.all([
        database.upload.aggregate({
            where: { userId, countsTowardQuota: true, deletedAt: null },
            _sum: { size: true },
        }),
        database.pendingLargeUpload.aggregate({ where: { userId }, _sum: { size: true } }),
    ]);
    return (saved._sum.size ?? 0) + (pending._sum.size ?? 0);
};

export const getLargeStorage = async (user: StorageOwner) => {
    const userId = user.id;
    const [used, files] = await Promise.all([
        getUsedStorage(userId),
        database.upload.findMany({
            where: { userId, countsTowardQuota: true, deletedAt: null },
            select: { name: true, size: true, createdAt: true, deleteCode: true },
            orderBy: { size: "desc" },
        }),
    ]);
    return { used, limit: getLargeLimits(user).storage, files };
};

const creations = new Map<string, Promise<unknown>>();

const createInOrder = async <T>(userId: string, create: () => Promise<T>) => {
    const creation = (creations.get(userId) ?? Promise.resolve()).then(create, create);
    creations.set(userId, creation);
    try {
        return await creation;
    } finally {
        if (creations.get(userId) === creation) creations.delete(userId);
    }
};

export const startLargeUpload = (user: StorageOwner, filename: string, size: number) =>
    createInOrder(user.id, async () => {
        const userId = user.id;
        const limit = getLargeLimits(user).storage;
        const used = await getUsedStorage(userId);
        if (used + size > limit) return { status: "quota_reached" as const, used, limit };

        const { filename: name } = await uploadUtils.generateUploadName(filename);
        const multipartId = await multipartService.create(name);
        const target = { name, multipartId };
        const [error] = await tryP(database.pendingLargeUpload.create({ data: { ...target, userId, size } }));
        if (error) {
            await tryP(multipartService.abort(target));
            throw error;
        }
        return { status: "created" as const, name };
    });

export const touchLargeUpload = async (name: string, userId: string) => {
    const [upload] = await database.pendingLargeUpload.updateManyAndReturn({
        where: { name, userId },
        data: { lastActivityAt: new Date() },
    });
    return upload;
};

export const getPartUrl = async (upload: PendingLargeUpload, partNumber: number) => {
    const partStart = (partNumber - 1) * PART_SIZE;
    const isValidPart = Number.isInteger(partNumber) && partNumber >= 1 && partStart < upload.size;
    if (!isValidPart) return null;
    return multipartService.getPartUrl(upload, partNumber, Math.min(PART_SIZE, upload.size - partStart));
};

export const closeLargeUpload = async (upload: PendingLargeUpload) => {
    const parts = await multipartService.listParts(upload);
    const receivedSize = parts.reduce((total, part) => total + (part.Size ?? 0), 0);
    if (receivedSize !== upload.size) return false;
    await multipartService.complete(upload, parts);
    return true;
};

export const forgetLargeUpload = (name: string) => database.pendingLargeUpload.deleteMany({ where: { name } });

const removeStaleUpload = async (upload: PendingLargeUpload) => {
    const isSaved = await database.upload.findUnique({ where: { name: upload.name }, select: { name: true } });
    if (!isSaved) {
        const [abortError] = await tryP(multipartService.abort(upload));
        const wasAlreadyClosed = abortError?.name === "NoSuchUpload";
        if (abortError && !wasAlreadyClosed) throw abortError;
        if (wasAlreadyClosed) await s3Service.deleteFile({ from: upload.name, storage: "LARGE" });
    }
    await forgetLargeUpload(upload.name);
};

export const removeStaleLargeUploads = async () => {
    if (!isLargeStorageEnabled) return;

    const lastActivityAt = { lt: new Date(Date.now() - STALE_AFTER_MS) };
    const [error, uploads] = await tryP(database.pendingLargeUpload.findMany({ where: { lastActivityAt } }));
    if (error) logger.error({ msg: "Falha ao buscar uploads grandes parados", error });

    for (const upload of uploads ?? []) {
        const [removeError] = await tryP(removeStaleUpload(upload));
        if (removeError) {
            logger.error({ msg: "Falha ao apagar upload grande parado", upload: upload.name, error: removeError });
        }
    }
};
