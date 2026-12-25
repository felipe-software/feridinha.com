import { getLargeStorage, getLargeUploadResult, tusServer } from "@/services/largeUpload";
import { isLargeStorageEnabled } from "@/services/s3";
import type { RequestHandler } from "express";

const creations = new Map<string, Promise<void>>();

const createInOrder = async (userId: string, create: () => Promise<void>) => {
    const creation = (creations.get(userId) ?? Promise.resolve()).then(create, create);
    creations.set(userId, creation);
    try {
        await creation;
    } finally {
        if (creations.get(userId) === creation) creations.delete(userId);
    }
};

const handleTus: RequestHandler = async (req, res) => {
    if (!isLargeStorageEnabled) {
        return res.status(503).error(req.t("upload.largeUploadUnavailable"), "large_upload_unavailable");
    }
    req.url = req.originalUrl;
    const handle = () => tusServer.handle(req, res);
    if (req.method === "POST") return createInOrder(req.session.user!.id, handle);
    await handle();
};

const getStorage: RequestHandler = async (req, res) => {
    if (!isLargeStorageEnabled) {
        return res.status(503).error(req.t("upload.largeUploadUnavailable"), "large_upload_unavailable");
    }
    return res.success(null, await getLargeStorage(req.session.user!.id));
};

const getResult: RequestHandler = (req, res) => {
    const result = getLargeUploadResult(req.params.id as string, req.session.user!.id);

    if (!result) return res.status(404).error(req.t("upload.largeUploadNotFound"), "large_upload_not_found");
    if (result.status === "done") return res.json(result.response);
    if (result.status === "processing") return res.status(202).json({ success: true, code: "processing" });
    return res.status(500).error(req.t("upload.processedUploadError"), "processed_upload_error");
};

export default { handleTus, getStorage, getResult };
