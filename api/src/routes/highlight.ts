import highlightController from "@/controllers/highlight";
import middlewares from "@/middlewares";
import asyncHandler from "@/utils/asyncHandler";
import { highlightValidations } from "@/validations/highlight";
import { Router } from "express";

const route = Router();

route.post(
    "/suggest",
    middlewares.rateLimit.highlight,
    middlewares.auth({ strict: false }),
    middlewares.zod(highlightValidations.suggestHighlightSchema, "body"),
    asyncHandler(highlightController.suggestHighlight),
);

route.get("/likes", middlewares.rateLimit.highlightLikes, asyncHandler(highlightController.getLikes));

route.post(
    "/like",
    middlewares.rateLimit.highlightLikes,
    middlewares.zod(highlightValidations.likeHighlightSchema, "body"),
    asyncHandler(highlightController.likeHighlight),
);

export default route;
