import largeUploadController from "@/controllers/largeUpload";
import middlewares from "@/middlewares";
import asyncHandler from "@/utils/asyncHandler";
import { uploadValidations } from "@/validations/upload";
import { Router } from "express";

const route = Router();

route.post("/", middlewares.rateLimit.largeUpload);
route.use(middlewares.auth({ strict: true }), largeUploadController.requireLargeStorage);
route.get("/storage", asyncHandler(largeUploadController.getStorage));
route.post(
    "/",
    middlewares.zod(uploadValidations.createLargeUploadSchema),
    asyncHandler(largeUploadController.start),
);
route.post("/:name/parts/:partNumber", asyncHandler(largeUploadController.signPart));
route.post("/:name/complete", asyncHandler(largeUploadController.finish));

export default route;
