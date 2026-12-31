import env from "@/config/env";
import { getRequestSite } from "@/config/sites";
import achievements from "@/handlers/achievements";
import database from "@/services/database";
import { getHighlightLikes } from "@/services/highlightLikes";
import posthog from "@/services/posthog";
import type { likeHighlightSchema, suggestHighlightSchema } from "@/validations/highlight";
import type { RequestHandler } from "express";
import type { z } from "zod";

const suggestHighlight: RequestHandler = async (req, res) => {
    const { name, credit: typedName, isNameHidden } = req.body as z.infer<typeof suggestHighlightSchema>;
    const { user } = req.session;
    const userId = user?.id;
    const upload = await database.upload.findUnique({ where: { name } });

    const isSomeoneElses = Boolean(upload?.userId) && upload?.userId !== userId;
    if (!upload || upload.deletedAt || isSomeoneElses) {
        return res.status(404).error(req.t("highlight.uploadNotFound"), "upload_not_found");
    }

    const { mimeType } = upload;
    const isMedia = /^(image|video)\//.test(mimeType);
    if (!isMedia) return res.status(415).error(req.t("highlight.mediaOnly"), "media_only");

    const accountName = isNameHidden ? null : user?.name;
    const credit = user ? accountName : typedName || null;

    const { count } = await database.highlightSuggestion.createMany({
        data: { uploadName: name, userId, credit },
        skipDuplicates: true,
    });

    const isNew = count > 0;
    if (isNew) {
        posthog.capture(userId ?? "anonymous", "highlight_suggested", {
            url: `${env.IMAGE_PREFIX_URL}${name}`,
            name,
            mimeType,
            credit,
            site: getRequestSite(req).id,
        });
    }
    if (user) await achievements.handleUpdate(user, { context: "highlight" });

    res.success(req.t("highlight.suggested"), null, "highlight_suggested");
};

const getLikes: RequestHandler = async (_req, res) => {
    res.success(null, await getHighlightLikes());
};

const likeHighlight: RequestHandler = (req, res) => {
    const { name, distinctId, isLiked } = req.body as z.infer<typeof likeHighlightSchema>;
    posthog.capture(distinctId, isLiked ? "highlight_liked" : "highlight_unliked", {
        name,
        site: getRequestSite(req).id,
    });
    res.success(null);
};

const highlightController = { suggestHighlight, getLikes, likeHighlight };

export default highlightController;
