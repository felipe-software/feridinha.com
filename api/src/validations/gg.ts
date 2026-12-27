import { GgPlan } from "@prisma/client";
import { z } from "zod";

export const createGgPaymentSchema = z.object({ plan: z.enum(GgPlan) });

export const wooviWebhookSchema = z.object({
    charge: z.object({ correlationID: z.string() }).nullish().catch(null),
});

export type WooviWebhookBody = z.infer<typeof wooviWebhookSchema>;
