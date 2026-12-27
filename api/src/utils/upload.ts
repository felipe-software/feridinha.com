import logger from "@/config/logger";
import constants from "@/constants";
import database from "@/services/database";
import fileUtils from "@/utils/file";
import { tryP } from "@/utils/promises";
import { DefaultExiftoolArgs, DefaultExifToolOptions, ExifTool } from "exiftool-vendored";
import mimetype from "mime-types";
import path from "path";

const exiftool = new ExifTool({
    ...DefaultExifToolOptions,
    exiftoolArgs: ["-overwrite_original_in_place", "-stay_open", "True", "-@", "-"],
});

export type UploadErrorType = {
    message: string;
    code: string;
    statusCode: number;
};

const filterUpload = ({
    originalFilename,
    fieldName,
}: {
    originalFilename: string | null;
    fieldName: string | null;
}): null | UploadErrorType => {
    let error: UploadErrorType | null = null;

    if (!fieldName || fieldName !== "file") {
        error = { code: "wrong_form_field", message: "Form field deve ser 'file'", statusCode: 400 };
        return error;
    }

    const extension = path.extname(originalFilename ?? "").toLowerCase();
    const isExtensionValid = /^\.[a-z0-9]{1,5}$/.test(extension);
    const isTypeKnown = Boolean(mimetype.lookup(extension));
    const isExtensionBlocked = constants.blacklistedExtensions.includes(extension);
    const isExtensionAllowed = isExtensionValid && isTypeKnown && !isExtensionBlocked;
    if (!isExtensionAllowed) {
        error = { code: "extension_not_allowed", message: "Extensão não permitida", statusCode: 415 };
        return error;
    }

    return null;
};

export interface UploadNameResult {
    filename: string;
    filenameWithPath: string;
}

let iteration = 0;

const generateUploadName = async (originalName: string): Promise<UploadNameResult> => {
    const extension = path.extname(originalName);
    const characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";

    let result = "";
    for (let i = 0; i < 5; i++) {
        result += characters.charAt(Math.floor(Math.random() * characters.length));
    }
    result += extension;

    const existingUpload = await database.upload.findUnique({
        where: { name: result },
        select: { name: true },
    });
    if (existingUpload) {
        logger.warn({ filename: result, iteration }, "Arquivo já existe");
        iteration += 1;
        return generateUploadName(originalName);
    }

    const fileWithPath = fileUtils.getUploadFilePath(result);
    return { filename: result, filenameWithPath: fileWithPath };
};

const generateAlbumName = async (): Promise<string> => {
    const characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";

    let result = "";
    for (let i = 0; i < 12; i++) {
        result += characters.charAt(Math.floor(Math.random() * characters.length));
    }

    return result;
};

const stripMetadata = async (
    tempPath: string,
    filename: string,
    tool: Pick<ExifTool, "deleteAllTags"> = exiftool,
) => {
    const extension = path.extname(filename).toLowerCase();
    if (!constants.metadataExtensions.includes(extension)) return false;

    logger.info({ msg: "Starting exiftool", tempPath });
    const response = await tool
        .deleteAllTags(tempPath, { retain: ["Orientation"] })
        .then((data) => {
            return true;
        })
        .catch((error) => {
            logger.error({ msg: "Falha no exiftool", tempPath, error: error.message });
            return true;
        });

    tryP(fileUtils.deleteFile(tempPath + "_original", { surpressError: true }));
    return response;
};

const uploadUtils = { filterUpload, generateUploadName, stripMetadata, generateAlbumName };
export default uploadUtils;
