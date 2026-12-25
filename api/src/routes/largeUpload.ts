import largeUploadController from "@/controllers/largeUpload";
import middlewares from "@/middlewares";
import asyncHandler from "@/utils/asyncHandler";
import { Router } from "express";

const route = Router();

route.post("/", middlewares.rateLimit.largeUpload);
route.use(middlewares.auth({ strict: true }));
route.get("/storage", asyncHandler(largeUploadController.getStorage));
route.get("/:id/result", asyncHandler(largeUploadController.getResult));
route.use(asyncHandler(largeUploadController.handleTus));

export default route;
