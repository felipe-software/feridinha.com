import cryptography from "@/config/cryptography";
import env from "@/config/env";
import logger from "@/config/logger";
import { saveUserUploadAndAchievements } from "@/controllers/upload";
import database from "@/services/database";
import { getLargeLimits } from "@/services/gg";
import {
    closeLargeUpload,
    forgetLargeUpload,
    getLargeStorage,
    getPartUrl,
    PART_SIZE,
    startLargeUpload,
    touchLargeUpload,
} from "@/services/largeUpload";
import posthog from "@/services/posthog";
import { isLargeStorageEnabled, s3Service } from "@/services/s3";
import { tryP } from "@/utils/promises";
import uploadUtils from "@/utils/upload";
import type { Upload } from "@prisma/client";
import type { Request, RequestHandler, Response } from "express";
import path from "path";

const formatSize = (bytes: number) => {
    const megabytes = bytes / 1024 ** 2;
    return megabytes < 1024 ? `${Number(megabytes.toFixed(1))}MB` : `${Number((megabytes / 1024).toFixed(1))}GB`;
};

const reject = (req: Request, res: Response, statusCode: number, error: string, code: string) => {
    posthog.capture(req.session.user!.id, "upload_error", { upload_source: "large_file", error_code: code });
    return res.status(statusCode).error(error, code);
};

const requireLargeStorage: RequestHandler = (req, res, next) => {
    if (isLargeStorageEnabled) return next();
    return res.status(503).error(req.t("upload.largeUploadUnavailable"), "large_upload_unavailable");
};

const getStorage: RequestHandler = async (req, res) =>
    res.success(null, await getLargeStorage(req.session.user!));

const start: RequestHandler = async (req, res) => {
    const { filename, size } = req.body as { filename: string; size: number };
    const limit = getLargeLimits(req.session.user!).file;
    if (size > limit) {
        const error = req.t("upload.maxFileSizeReached", { limit: formatSize(limit) });
        return reject(req, res, 413, error, "max_file_size_reached");
    }
    if (uploadUtils.filterUpload({ originalFilename: filename, fieldName: "file" })) {
        return reject(req, res, 415, req.t("upload.extensionNotAllowed"), "extension_not_allowed");
    }

    const upload = await startLargeUpload(req.session.user!, filename, size);
    if (upload.status === "quota_reached") {
        const usage = { used: formatSize(upload.used), limit: formatSize(upload.limit) };
        return reject(req, res, 413, req.t("upload.largeStorageQuotaReached", usage), "large_storage_quota_reached");
    }

    return res.success(null, { name: upload.name, partSize: PART_SIZE });
};

const signPart: RequestHandler = async (req, res) => {
    const { name, partNumber } = req.params as { name: string; partNumber: string };
    const upload = await touchLargeUpload(name, req.session.user!.id);
    if (!upload) return res.status(404).error(req.t("upload.largeUploadNotFound"), "large_upload_not_found");

    const url = await getPartUrl(upload, Number(partNumber));
    if (!url) return res.status(400).error(req.t("upload.badRequest"), "bad_request");
    return res.success(null, { url });
};

const sendUpload = (res: Response, upload: Pick<Upload, "name" | "deleteCode" | "mimeType" | "size">) =>
    res.json({
        success: true,
        message: `${env.IMAGE_PREFIX_URL}${upload.name}`,
        delete: `${env.CLIENT_URL}/delete/${upload.deleteCode}`,
        filename: upload.name,
        code: "new_upload_created",
        mimeType: upload.mimeType,
        size: upload.size,
    });

const finish: RequestHandler = async (req, res) => {
    const user = req.session.user!;
    const name = req.params.name as string;
    const findSaved = () => database.upload.findFirst({ where: { name, userId: user.id, deletedAt: null } });

    const saved = await findSaved();
    if (saved) return sendUpload(res, saved);

    const upload = await touchLargeUpload(name, user.id);
    if (!upload) return res.status(404).error(req.t("upload.largeUploadNotFound"), "large_upload_not_found");

    const startedAt = performance.now();
    const deleteCode = await cryptography.encryptLegacyDeletionCode(name);
    if (!deleteCode) return reject(req, res, 500, req.t("upload.processedUploadError"), "processing_failed");

    const [closeError, isComplete] = await tryP(closeLargeUpload(upload));
    if (closeError) {
        logger.error({ msg: "Falha ao concluir upload grande", upload: name, error: closeError });
        return reject(req, res, 500, req.t("upload.processedUploadError"), "processing_failed");
    }
    if (!isComplete) return reject(req, res, 400, req.t("upload.badRequest"), "bad_request");

    const isSaved = await saveUserUploadAndAchievements({
        deleteCode,
        uploadSize: upload.size,
        uploadName: { filename: name, filenameWithPath: name },
        userAgent: req.headers["user-agent"],
        user,
        storage: "LARGE",
    })();
    const created = isSaved ? await findSaved() : null;
    if (!created) {
        await tryP(s3Service.deleteFile({ from: name, storage: "LARGE" }));
        await tryP(forgetLargeUpload(name));
        return reject(req, res, 500, req.t("upload.processedUploadError"), "processing_failed");
    }
    await tryP(forgetLargeUpload(name));

    posthog.capture(user.id, "upload_success", {
        upload_source: "large_file",
        file_size: upload.size,
        file_extension: path.extname(name),
        processing_time_ms: performance.now() - startedAt,
    });
    return sendUpload(res, created);
};

export default { requireLargeStorage, getStorage, start, signPart, finish };
