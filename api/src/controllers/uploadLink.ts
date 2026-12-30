import cryptography from "@/config/cryptography";
import logger from "@/config/logger";
import { getRequestSite } from "@/config/sites";
import constants from "@/constants";
import { saveUserUploadAndAchievements } from "@/controllers/upload";
import { ExternalImportError, externalPostImporter } from "@/services/external-post/importer";
import { detectPlatform } from "@/services/external-post/resolver";
import { SafeFetchError } from "@/services/external-post/safeFetchExternal";
import posthog from "@/services/posthog";
import { s3Service } from "@/services/s3";
import fileUtils from "@/utils/file";
import { tryP } from "@/utils/promises";
import tmpUtils from "@/utils/tmp";
import uploadUtils from "@/utils/upload";
import { uploadLinkSchema } from "@/validations/upload";
import { UserRole } from "@prisma/client";
import crypto from "crypto";
import type { RequestHandler } from "express";
import type { z } from "zod";

type LinkUploadStage = "resolve" | "parse" | "download" | "metadata" | "s3" | "database";

const handleLinkUpload: RequestHandler = async (req, res) => {
    const { link, client } = req.body as z.infer<typeof uploadLinkSchema>;
    const platform = detectPlatform(link);
    const userRole = req.session?.user?.role ?? UserRole.ANONYMOUS;
    const userLimit = constants.upload.fileLimitPerRole[userRole];
    const userId = req.session?.user?.id ?? "anonymous";
    const userAgent = req.headers["user-agent"];
    const startedAt = performance.now();
    let tempPath: string | undefined;
    let uploadedFilename: string | undefined;
    let currentStage: LinkUploadStage = "resolve";

    const captureError = (stage: LinkUploadStage, error: unknown) => {
        logger.error({ msg: "Falha ao importar link externo", stage, platform, link, error });
        posthog.capture(userId, "upload_error", {
            site: getRequestSite(req).id,
            upload_source: "social_link",
            client,
            platform,
            error_stage: stage,
            error_code: error instanceof SafeFetchError ? error.code : "unknown",
        });
    };

    if (!platform) {
        logger.warn({ msg: "Link externo não suportado", link });
        posthog.capture(userId, "upload_error", {
            site: getRequestSite(req).id,
            upload_source: "social_link",
            client,
            link,
            error_stage: "resolve",
            error_code: "link_platform_unknown",
        });
        return res.status(400).error(req.t("upload.linkPlatformUnknown"), "link_platform_unknown");
    }

    const processUpload = async () => {
        const [importError, imported] = await tryP(externalPostImporter.importPost(link, platform, userLimit));
        if (importError) {
            const { stage, cause, isTooLarge } = importError as ExternalImportError;
            captureError(stage, cause);
            if (stage === "parse") {
                return res.status(422).error(req.t("upload.externalLinkParseFailed"), "external_link_parse_failed");
            }
            if (isTooLarge) {
                return res
                    .status(413)
                    .error(
                        req.t("upload.maxFileSizeReached", { mb: userLimit / 1024 / 1024 }),
                        "max_file_size_reached",
                    );
            }
            if (cause.message === "Unsupported external content type") {
                return res
                    .status(415)
                    .error(req.t("upload.externalContentTypeUnsupported"), "external_content_type_unsupported");
            }
            return res.status(502).error(req.t("upload.externalLinkFetchFailed"), "external_link_fetch_failed");
        }
        const { media, sourceHost } = imported;

        currentStage = "metadata";
        const [uploadNameError, uploadName] = await tryP(
            uploadUtils.generateUploadName(`social.${media.extension}`),
        );
        if (uploadNameError) {
            captureError("metadata", uploadNameError);
            return res.status(500).error(req.t("upload.processedUploadError"), "processed_upload_error");
        }

        const [deleteCodeError, deleteCode] = await tryP(
            cryptography.encryptLegacyDeletionCode(uploadName.filename),
        );
        if (deleteCodeError || !deleteCode) {
            captureError("metadata", deleteCodeError ?? new Error("Could not generate deletion code"));
            return res.status(500).error(req.t("upload.processedUploadError"), "processed_upload_error");
        }

        tempPath = tmpUtils.getUploadTmpPath(`external_upload_${crypto.randomUUID()}.${media.extension}`);

        const [writeError, written] = await tryP(fileUtils.writeFileFromBuffer(media.body, tempPath));
        if (writeError || !written) {
            captureError("metadata", writeError ?? new Error("Could not write external media to temporary storage"));
            return res.status(500).error(req.t("upload.processedUploadError"), "processed_upload_error");
        }

        const [metadataError] = await tryP(uploadUtils.stripMetadata(tempPath, uploadName.filename));
        if (metadataError) {
            captureError("metadata", metadataError);
            return res.status(500).error(req.t("upload.processedUploadError"), "processed_upload_error");
        }

        currentStage = "s3";
        const [s3Error, uploaded] = await tryP(
            s3Service.uploadFile({ from: tempPath, to: uploadName.filename, isAbsolute: true }),
        );
        if (s3Error || !uploaded) {
            captureError("s3", s3Error ?? new Error("S3 upload returned false"));
            return res.status(500).error(req.t("upload.processedUploadError"), "processed_upload_error");
        }
        uploadedFilename = uploadName.filename;

        currentStage = "database";
        const [databaseError, saved] = await tryP(
            saveUserUploadAndAchievements({
                deleteCode,
                uploadSize: media.size,
                mimeType: media.contentType,
                uploadName,
                userAgent,
                origin: platform.toUpperCase() as Uppercase<typeof platform>,
                originRawUrl: link,
                user: req.session.user,
            })(),
        );
        if (databaseError || !saved) {
            captureError("database", databaseError ?? new Error("Could not persist external upload"));
            await tryP(s3Service.deleteFile({ from: uploadName.filename }));
            uploadedFilename = undefined;
            return res.status(500).error(req.t("upload.processedUploadError"), "processed_upload_error");
        }

        const time = performance.now() - startedAt;
        posthog.capture(userId, "upload_success", {
            site: getRequestSite(req).id,
            upload_source: "social_link",
            client,
            platform,
            source_host: sourceHost,
            file_size: media.size,
            file_extension: `.${media.extension}`,
            processing_time_ms: time,
        });

        const { clientUrl, filesUrl } = getRequestSite(req);
        return res.send({
            success: true,
            message: `${filesUrl}${uploadName.filename}`,
            delete: `${clientUrl}/delete/${deleteCode}`,
            filename: uploadName.filename,
            code: "new_upload_created",
            mimeType: media.contentType,
            size: media.size,
            sourcePlatform: platform,
            optimized: false,
            time,
        });
    };

    const [processError, response] = await tryP(processUpload());
    if (tempPath) await tryP(fileUtils.deleteFile(tempPath, { surpressError: true }));
    if (uploadedFilename) {
        logger.info({ msg: "Upload externo finalizado", upload: uploadedFilename, platform, user: userId });
    }

    if (processError) {
        captureError(currentStage, processError);
        if (res.headersSent) return res;
        return res.status(500).error(req.t("upload.processedUploadError"), "processed_upload_error");
    }

    return response;
};

export default { handleLinkUpload };
