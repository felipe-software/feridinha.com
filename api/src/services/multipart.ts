import { myEnv } from "@/config/env";
import {
    AbortMultipartUploadCommand,
    CompleteMultipartUploadCommand,
    CreateMultipartUploadCommand,
    ListPartsCommand,
    S3Client,
    UploadPartCommand,
    type ListPartsCommandOutput,
    type Part,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import type { PendingLargeUpload } from "@prisma/client";
import mimetype from "mime-types";

const PART_URL_TTL_SECONDS = 60 * 60;

const client = new S3Client({
    region: myEnv.S3_LARGE_REGION,
    endpoint: myEnv.S3_LARGE_ENDPOINT,
    credentials: {
        accessKeyId: myEnv.S3_LARGE_ACCESS_KEY_ID ?? "",
        secretAccessKey: myEnv.S3_LARGE_SECRET_ACCESS_KEY ?? "",
    },
    requestChecksumCalculation: "WHEN_REQUIRED",
    responseChecksumValidation: "WHEN_REQUIRED",
});

type MultipartTarget = Pick<PendingLargeUpload, "name" | "multipartId">;

const toParams = ({ name, multipartId }: MultipartTarget) => ({
    Bucket: myEnv.S3_LARGE_BUCKET,
    Key: name,
    UploadId: multipartId,
});

const create = async (name: string) => {
    const ContentType = mimetype.lookup(name) || "application/octet-stream";
    const command = new CreateMultipartUploadCommand({ Bucket: myEnv.S3_LARGE_BUCKET, Key: name, ContentType });
    const { UploadId } = await client.send(command);
    if (!UploadId) throw new Error("Storage did not return a multipart id");
    return UploadId;
};

const getPartUrl = (target: MultipartTarget, partNumber: number, size: number) =>
    getSignedUrl(
        client,
        new UploadPartCommand({ ...toParams(target), PartNumber: partNumber, ContentLength: size }),
        { expiresIn: PART_URL_TTL_SECONDS },
    );

const listParts = async (target: MultipartTarget) => {
    const parts: Part[] = [];
    let page: ListPartsCommandOutput | undefined;
    do {
        const PartNumberMarker = page?.NextPartNumberMarker;
        page = await client.send(new ListPartsCommand({ ...toParams(target), PartNumberMarker }));
        parts.push(...(page.Parts ?? []));
    } while (page.IsTruncated);
    return parts;
};

const complete = (target: MultipartTarget, parts: Part[]) =>
    client.send(
        new CompleteMultipartUploadCommand({
            ...toParams(target),
            MultipartUpload: { Parts: parts.map(({ ETag, PartNumber }) => ({ ETag, PartNumber })) },
        }),
    );

const abort = (target: MultipartTarget) => client.send(new AbortMultipartUploadCommand(toParams(target)));

export const multipartService = { create, getPartUrl, listParts, complete, abort };
