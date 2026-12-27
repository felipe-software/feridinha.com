import ggController from "@/controllers/gg";
import middlewares from "@/middlewares";
import asyncHandler from "@/utils/asyncHandler";
import { createGgPaymentSchema, wooviWebhookSchema } from "@/validations/gg";
import { Router } from "express";

const route = Router();

route.use(ggController.requireGg);
route.post("/webhook", middlewares.zod(wooviWebhookSchema), asyncHandler(ggController.receiveWebhook));
route.get("/plans", ggController.listPlans);
route.post(
    "/payment",
    middlewares.rateLimit.ggPayment,
    middlewares.auth({ strict: true }),
    middlewares.zod(createGgPaymentSchema),
    asyncHandler(ggController.createPayment),
);
route.get("/payment/:id", middlewares.auth({ strict: true }), asyncHandler(ggController.getPayment));

export default route;
