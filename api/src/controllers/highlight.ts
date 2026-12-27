import env from "@/config/env";
import database from "@/services/database";
import posthog from "@/services/posthog";
import type { suggestHighlightSchema } from "@/validations/highlight";
import type { RequestHandler } from "express";
import type { z } from "zod";

const suggestHighlight: RequestHandler = async (req, res) => {
    const { name, credit } = req.body as z.infer<typeof suggestHighlightSchema>;
    const userId = req.session.user?.id;
    const upload = await database.upload.findUnique({ where: { name } });

    const isSomeoneElses = Boolean(upload?.userId) && upload?.userId !== userId;
    if (!upload || upload.deletedAt || isSomeoneElses) {
        return res.status(404).error(req.t("highlight.uploadNotFound"), "upload_not_found");
    }

    const { mimeType } = upload;
    const isMedia = /^(image|video)\//.test(mimeType);
    if (!isMedia) return res.status(415).error(req.t("highlight.mediaOnly"), "media_only");

    const { count } = await database.highlightSuggestion.createMany({
        data: { uploadName: name, credit: credit || null },
        skipDuplicates: true,
    });

    const isNew = count > 0;
    if (isNew) {
        posthog.capture(userId ?? "anonymous", "highlight_suggested", {
            url: `${env.IMAGE_PREFIX_URL}${name}`,
            name,
            mimeType,
            credit,
        });
    }

    res.success(req.t("highlight.suggested"), null, "highlight_suggested");
};

const highlightController = { suggestHighlight };

export default highlightController;
