import env from "@/config/env";
import database from "@/services/database";
import { trackLargeFileServed } from "@/services/largeFileMetrics";
import { s3Service } from "@/services/s3";
import { isLargeFile } from "@/utils/largeFile";
import type { RequestHandler } from "express";
import { readFileSync } from "fs";
import path from "path";
import prettyBytes from "pretty-bytes";

type Engine = "chromium" | "firefox" | "webkit";

const readNoise = (name: string) => {
    const file = readFileSync(path.join(process.cwd(), "assets", "viewer", `imagedoc-${name}noise.png`));
    return `data:image/png;base64,${file.toString("base64")}`;
};

const firefoxNoise = { dark: readNoise("dark"), light: readNoise("light") };

const downloadedTypes: Record<Engine, RegExp | null> = {
    chromium: /^video\/quicktime$/,
    firefox: /^audio\/(x-|vnd\.)?wave?$/,
    webkit: null,
};

const getEngine = (userAgent: string): Engine => {
    if (/Gecko\/\d/.test(userAgent)) return "firefox";
    if (/Chrome\/\d/.test(userAgent)) return "chromium";
    return "webkit";
};

const getKind = (mimeType: string) => {
    if (/^image\/(png|jpeg|gif|webp|avif|bmp|x-ms-bmp)$/.test(mimeType)) return "image";
    if (/^(video|audio)\//.test(mimeType)) return "media";
    return null;
};

const middleware: RequestHandler = async (req, res) => {
    const name = req.path.slice(1);
    const upload = await database.upload.findUnique({ where: { name }, include: { user: { select: { name: true } } } });

    if (!upload || !isLargeFile(upload)) {
        return res.redirect(302, s3Service.getPublicUrl(encodeURIComponent(name)));
    }

    res.vary("User-Agent");
    res.setHeader("Cache-Control", "private, no-cache");
    if (req.query.download !== undefined) {
        trackLargeFileServed(req, upload, "download");
        return res.redirect(302, s3Service.getDownloadUrl(name, "LARGE"));
    }

    const fileUrl = s3Service.getPublicUrl(name, "LARGE");
    const engine = getEngine(req.headers["user-agent"] ?? "");
    const kind = getKind(upload.mimeType);
    const isDownloadedByBrowser = downloadedTypes[engine]?.test(upload.mimeType);
    if (!kind || isDownloadedByBrowser) {
        trackLargeFileServed(req, upload, "file");
        return res.redirect(302, fileUrl);
    }

    trackLargeFileServed(req, upload, "viewer");
    return res.render(`viewer/${kind}`, {
        name,
        fileUrl,
        pageUrl: `${env.IMAGE_PREFIX_URL}${name}`,
        downloadUrl: `${env.LARGE_VIEWER_URL}/${name}?download`,
        mimeType: upload.mimeType,
        family: upload.mimeType.split("/")[0],
        description: `${prettyBytes(upload.size)}${upload.user ? ` • @${upload.user.name}` : ""}`,
        engine,
        isPortuguese: req.locale === "pt-BR",
        noise: firefoxNoise,
    });
};

export default { middleware };
