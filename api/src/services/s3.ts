import { myEnv } from "@/config/env";
import fileUtils from "@/utils/file";
import type { UploadStorage } from "@prisma/client";
import bun from "bun";

const UPLOAD_TIMEOUT_MS: Record<UploadStorage, number> = {
    DEFAULT: 15 * 60 * 1000,
    LARGE: 60 * 60 * 1000,
};

const s3Client = new bun.S3Client({
    region: myEnv.S3_REGION,
    endpoint: myEnv.S3_ENDPOINT,
    accessKeyId: myEnv.S3_ACCESS_KEY_ID,
    secretAccessKey: myEnv.S3_SECRET_ACCESS_KEY,
    acl: "public-read",
    bucket: myEnv.S3_BUCKET,
});

export const isLargeStorageEnabled = Boolean(
    myEnv.S3_LARGE_REGION &&
        myEnv.S3_LARGE_ENDPOINT &&
        myEnv.S3_LARGE_ACCESS_KEY_ID &&
        myEnv.S3_LARGE_SECRET_ACCESS_KEY &&
        myEnv.S3_LARGE_BUCKET &&
        myEnv.S3_LARGE_RESULT_URL &&
        myEnv.LARGE_VIEWER_URL,
);

const largeS3Client = new bun.S3Client({
    region: myEnv.S3_LARGE_REGION,
    endpoint: myEnv.S3_LARGE_ENDPOINT,
    accessKeyId: myEnv.S3_LARGE_ACCESS_KEY_ID,
    secretAccessKey: myEnv.S3_LARGE_SECRET_ACCESS_KEY,
    acl: "public-read",
    bucket: myEnv.S3_LARGE_BUCKET,
});

const getClient = (storage: UploadStorage = "DEFAULT") => {
    if (storage === "DEFAULT") return s3Client;
    if (!isLargeStorageEnabled) throw new Error("Large file storage is not configured");
    return largeS3Client;
};

const getPublicUrl = (name: string, storage: UploadStorage = "DEFAULT") => {
    const baseUrl = storage === "LARGE" ? myEnv.S3_LARGE_RESULT_URL : myEnv.S3_RESULT_URL;
    return `${baseUrl}/${name}`;
};

const getDownloadUrl = (name: string, storage: UploadStorage) =>
    getClient(storage).presign(name, {
        expiresIn: 60 * 60,
        contentDisposition: `attachment; filename="${name}"`,
    });

const uploadFile = async ({
    from,
    to,
    isAbsolute = false,
    storage = "DEFAULT",
}: {
    from: string;
    to: string;
    isAbsolute?: boolean;
    storage?: UploadStorage;
}): Promise<boolean> => {
    const fileWithPath = isAbsolute ? from : fileUtils.getUploadFilePath(from);
    const file = bun.file(fileWithPath);

    let timer: ReturnType<typeof setTimeout> | undefined;
    const timeout = new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error(`S3 upload timed out: ${to}`)), UPLOAD_TIMEOUT_MS[storage]);
    });

    try {
        await Promise.race([getClient(storage).write(to, file, { acl: "public-read" }), timeout]);
    } finally {
        clearTimeout(timer);
    }

    return true;
};

const deleteFile = async ({ from, storage }: { from: string; storage?: UploadStorage }) => {
    const file = getClient(storage).file(from);
    await file.delete();
    return true;
};

const getFile = async ({ from }: { from: string }) => {
    const file = s3Client.file(from);
    
    return file;
};

export const s3Service = { uploadFile, getFile, deleteFile, getPublicUrl, getDownloadUrl };
