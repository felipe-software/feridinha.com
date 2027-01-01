import loginController from "@/controllers/login";
import middlewares from "@/middlewares";
import rateLimit from "@/middlewares/rate-limit";
import { validateSchema } from "@/middlewares/zod";
import asyncHandler from "@/utils/asyncHandler";
import { loginValidations } from "@/validations/login";
import { Router } from "express";

const route = Router();
const strictAuth = middlewares.auth({ strict: true });
const sessionAuth = middlewares.auth({ strict: true, sessionOnly: true });

route.get("/session", rateLimit.user, strictAuth, asyncHandler(loginController.getSession));
route.use(rateLimit.login);
route.post(
    "/app/complete",
    validateSchema(loginValidations.completeAppLoginSchema),
    asyncHandler(loginController.completeAppLogin),
);
route.get("/app/native", loginController.getNativeLogin);
route.post(
    "/app/native",
    validateSchema(loginValidations.completeNativeLoginSchema),
    asyncHandler(loginController.completeNativeLogin),
);
route.post(
    "/app/code",
    validateSchema(loginValidations.completeCodeLoginSchema),
    asyncHandler(loginController.completeCodeLogin),
);
route.post(
    "/accounts/link/native",
    sessionAuth,
    validateSchema(loginValidations.completeNativeLoginSchema),
    asyncHandler(loginController.startNativeLink),
);
route.post("/accounts/link/complete", sessionAuth, asyncHandler(loginController.completeLink));
route.post("/accounts/merge/complete", sessionAuth, asyncHandler(loginController.completeMerge));
route.put("/accounts/primary", sessionAuth, asyncHandler(loginController.setPrimaryAccount));
route.delete("/accounts/:provider", sessionAuth, asyncHandler(loginController.unlinkAccount));
route.post("/:provider/link", sessionAuth, asyncHandler(loginController.startLink));
route.get("/:provider/link/redirect", asyncHandler(loginController.linkRedirect));
route.get("/:provider/redirect", asyncHandler(loginController.oauthRedirect));
route.get("/:provider/callback", asyncHandler(loginController.oauthCallback));
route.get("/validate", strictAuth, asyncHandler(loginController.validateLogin));

export default route;
