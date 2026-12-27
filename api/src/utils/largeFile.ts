import type { Upload } from "@prisma/client";
import type { Request } from "express";

const LINK_PREVIEW_AGENTS = /bot\b|facebookexternalhit|whatsapp|slackbot|embedly|skypeuripreview/i;

export const isLargeFile = (upload: Pick<Upload, "storage" | "deletedAt">) =>
    upload.storage === "LARGE" && !upload.deletedAt;

export const isLinkPreview = (req: Pick<Request, "headers">) =>
    LINK_PREVIEW_AGENTS.test(req.headers["user-agent"] ?? "");

export const shouldOpenViewer = (req: Pick<Request, "headers">) => {
    if (isLinkPreview(req)) return true;

    const destination = req.headers["sec-fetch-dest"];
    if (destination) return destination === "document";

    return Boolean(req.headers.accept?.includes("text/html"));
};
