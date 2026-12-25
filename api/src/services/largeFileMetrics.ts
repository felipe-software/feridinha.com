import logger from "@/config/logger";
import database from "@/services/database";
import posthog from "@/services/posthog";
import { isLargeStorageEnabled } from "@/services/s3";
import { isLinkPreview } from "@/utils/largeFile";
import { tryP } from "@/utils/promises";
import type { Upload } from "@prisma/client";
import type { Request } from "express";
import path from "path";

export const trackLargeFileServed = (
    req: Pick<Request, "method" | "headers">,
    upload: Pick<Upload, "name" | "size" | "userId">,
    servedAs: "viewer" | "file" | "download",
) => {
    const { range } = req.headers;
    const isFollowUpChunk = Boolean(range && !range.startsWith("bytes=0-"));
    if (req.method !== "GET" || isFollowUpChunk || isLinkPreview(req)) return;

    posthog.capture("anonymous", "large_file_served", {
        file_name: upload.name,
        file_size: upload.size,
        file_extension: path.extname(upload.name),
        owner_id: upload.userId,
        served_as: servedAs,
        $process_person_profile: false,
    });
};

export const trackLargeStorageUsage = async () => {
    if (!isLargeStorageEnabled) return;

    const [error, usage] = await tryP(
        database.upload.aggregate({
            where: { storage: "LARGE", deletedAt: null },
            _sum: { size: true },
            _count: true,
        }),
    );
    if (error) {
        logger.error({ msg: "Falha ao medir o armazenamento de arquivos grandes", error });
        return;
    }

    posthog.capture("large-storage", "large_storage_usage", {
        total_bytes: usage._sum.size ?? 0,
        file_count: usage._count,
        $process_person_profile: false,
    });
};
