import cryptography from "@/config/cryptography";
import env from "@/config/env";
import logger from "@/config/logger";
import constants from "@/constants";
import { saveUserUploadAndAchievements } from "@/controllers/upload";
import database from "@/services/database";
import posthog from "@/services/posthog";
import { s3Service } from "@/services/s3";
import fileUtils from "@/utils/file";
import { tryP } from "@/utils/promises";
import uploadUtils from "@/utils/upload";
import { FileStore } from "@tus/file-store";
import { Server, type Upload as TusUpload } from "@tus/server";
import type { Request } from "express";
import fs from "fs/promises";
import mimetype from "mime-types";
import path from "path";

const UPLOAD_DIR = fileUtils.getUploadFilePath("large");
const STALE_AFTER_MS = 30 * 60 * 1000;
const RESULT_TTL_MS = 60 * 60 * 1000;
const FREE_DISK_RESERVE = 1024 ** 3;

type LargeUploadResult =
    | { userId: string; status: "processing" | "error" }
    | { userId: string; status: "done"; response: Record<string, unknown> };

const results = new Map<string, LargeUploadResult>();

const rejectUpload = (req: Request, statusCode: number, error: string, code: string) => {
    posthog.capture(req.session.user!.id, "upload_error", { upload_source: "large_file", error_code: code });
    return { status_code: statusCode, body: JSON.stringify({ success: false, error, code }) };
};

const store = new FileStore({ directory: UPLOAD_DIR });

const toGigabytes = (bytes: number) => `${Number((bytes / 1024 ** 3).toFixed(1))}GB`;

const getPendingUploads = async () => {
    const ids = (await store.configstore.list?.()) ?? [];
    const uploads = await Promise.all(ids.map((id) => tryP(store.getUpload(id))));
    return uploads.flatMap(([, upload]) => upload ?? []);
};

const getUsedStorage = async (userId: string, pendingUploads: TusUpload[]) => {
    const saved = await database.upload.aggregate({
        where: { userId, countsTowardQuota: true, deletedAt: null },
        _sum: { size: true },
    });
    const ownPending = pendingUploads.filter((upload) => upload.metadata?.userId === userId);
    return ownPending.reduce((total, upload) => total + (upload.size ?? 0), saved._sum.size ?? 0);
};

const hasRoomFor = async (size: number, pendingUploads: TusUpload[]) => {
    const reserved = pendingUploads.reduce((total, upload) => total + (upload.size ?? 0) - upload.offset, 0);
    const { bavail, bsize } = await fs.statfs(UPLOAD_DIR);
    const sizeWithMetadataCopy = size * 2;
    return bavail * bsize - reserved - sizeWithMetadataCopy > FREE_DISK_RESERVE;
};

const processUpload = async (upload: TusUpload, req: Request) => {
    const user = req.session.user!;
    const startedAt = performance.now();
    const tempPath = path.join(UPLOAD_DIR, upload.id);

    const uploadName = await uploadUtils.generateUploadName(upload.metadata!.filename!);
    const deleteCode = await cryptography.encryptLegacyDeletionCode(uploadName.filename);
    if (!deleteCode) throw new Error("Could not generate deletion code");

    await uploadUtils.stripLargeFileMetadata(tempPath);
    await s3Service.uploadFile({ from: tempPath, to: uploadName.filename, isAbsolute: true, storage: "LARGE" });

    const [databaseError, saved] = await tryP(
        saveUserUploadAndAchievements({
            deleteCode,
            uploadSize: upload.size!,
            uploadName,
            userAgent: req.headers["user-agent"],
            user,
            storage: "LARGE",
        })(),
    );
    if (databaseError || !saved) {
        await tryP(s3Service.deleteFile({ from: uploadName.filename, storage: "LARGE" }));
        throw databaseError ?? new Error("Could not persist large upload");
    }

    posthog.capture(user.id, "upload_success", {
        upload_source: "large_file",
        file_size: upload.size,
        file_extension: path.extname(uploadName.filename),
        processing_time_ms: performance.now() - startedAt,
    });

    return {
        success: true,
        message: `${env.IMAGE_PREFIX_URL}${uploadName.filename}`,
        delete: `${env.CLIENT_URL}/delete/${deleteCode}`,
        filename: uploadName.filename,
        code: "new_upload_created",
        mimeType: mimetype.lookup(uploadName.filename) || "application/octet-stream",
        size: upload.size,
    };
};

const finishUpload = async (upload: TusUpload, req: Request) => {
    const userId = req.session.user!.id;
    const [error, response] = await tryP(processUpload(upload, req));

    if (error) {
        logger.error({ msg: "Falha ao processar upload grande", uploadId: upload.id, error });
        posthog.capture(userId, "upload_error", { upload_source: "large_file", error_code: "processing_failed" });
        results.set(upload.id, { userId, status: "error" });
    } else {
        results.set(upload.id, { userId, status: "done", response });
    }

    await tryP(store.remove(upload.id));
    setTimeout(() => results.delete(upload.id), RESULT_TTL_MS);
};

type TusRequest = Parameters<Server["handleWeb"]>[0] & { runtime?: { node?: { req: unknown } } };
const getExpressRequest = (req: TusRequest) => req.runtime!.node!.req as Request;

export const tusServer = new Server({
    path: "/upload/tus",
    datastore: store,
    relativeLocation: true,
    allowedOrigins: [new URL(env.CLIENT_URL).origin],
    onUploadCreate: async (tusRequest, upload) => {
        const req = getExpressRequest(tusRequest);
        const limit = constants.upload.largeFileLimit;

        if (!upload.size) throw rejectUpload(req, 400, req.t("upload.badRequest"), "bad_request");
        if (upload.size > limit) {
            const error = req.t("upload.maxFileSizeReached", { limit: toGigabytes(limit) });
            throw rejectUpload(req, 413, error, "max_file_size_reached");
        }

        const originalFilename = upload.metadata?.filename ?? null;
        const isRejected = uploadUtils.filterUpload({ originalFilename, fieldName: "file" });
        if (isRejected) throw rejectUpload(req, 415, req.t("upload.extensionNotAllowed"), "extension_not_allowed");

        const userId = req.session.user!.id;
        const pendingUploads = await getPendingUploads();
        const quota = constants.upload.largeStoragePerUser;
        const used = await getUsedStorage(userId, pendingUploads);
        if (used + upload.size > quota) {
            const usage = { used: toGigabytes(used), limit: toGigabytes(quota) };
            throw rejectUpload(req, 413, req.t("upload.largeStorageQuotaReached", usage), "large_storage_quota_reached");
        }

        if (!(await hasRoomFor(upload.size, pendingUploads))) {
            throw rejectUpload(req, 507, req.t("upload.serverStorageFull"), "server_storage_full");
        }

        return { metadata: { filename: originalFilename, userId } };
    },
    onIncomingRequest: async (tusRequest, uploadId) => {
        const req = getExpressRequest(tusRequest);
        const [, upload] = await tryP(store.getUpload(uploadId));
        const isOwner = !upload || upload.metadata?.userId === req.session.user!.id;
        if (!isOwner) throw rejectUpload(req, 404, req.t("upload.largeUploadNotFound"), "large_upload_not_found");
    },
    onUploadFinish: async (tusRequest, upload) => {
        const req = getExpressRequest(tusRequest);
        results.set(upload.id, { userId: req.session.user!.id, status: "processing" });
        void finishUpload(upload, req);
        return {};
    },
});

export const getLargeStorage = async (userId: string) => {
    const [used, files] = await Promise.all([
        getPendingUploads().then((pendingUploads) => getUsedStorage(userId, pendingUploads)),
        database.upload.findMany({
            where: { userId, countsTowardQuota: true, deletedAt: null },
            select: { name: true, size: true, createdAt: true, deleteCode: true },
            orderBy: { size: "desc" },
        }),
    ]);
    return { used, limit: constants.upload.largeStoragePerUser, files };
};

export const getLargeUploadResult = (uploadId: string, userId: string) => {
    const result = results.get(uploadId);
    return result?.userId === userId ? result : null;
};

export const removeStaleLargeUploads = async () => {
    const [, files] = await tryP(fs.readdir(UPLOAD_DIR));
    for (const file of files ?? []) {
        const filePath = path.join(UPLOAD_DIR, file);
        const uploadId = file.split(/[._]/)[0]!;
        const [, content] = await tryP(fs.stat(path.join(UPLOAD_DIR, uploadId)));
        const [, stats] = content ? [null, content] : await tryP(fs.stat(filePath));
        const isProcessing = results.get(uploadId)?.status === "processing";
        const isStale = stats && Date.now() - stats.mtimeMs > STALE_AFTER_MS;
        if (isStale && !isProcessing) await fileUtils.deleteFile(filePath);
    }
};
