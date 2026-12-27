import accountController from "@/controllers/account";
import middlewares from "@/middlewares";
import asyncHandler from "@/utils/asyncHandler";
import { Router } from "express";

const route = Router();

route.delete(
    "/",
    middlewares.rateLimit.delete,
    middlewares.auth({ strict: true }),
    asyncHandler(accountController.deleteMyAccount),
);

export default route;
