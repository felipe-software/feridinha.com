import z from "zod";

export const completeAppLoginSchema = z.object({
    ticket: z.string().min(1),
    verifier: z.string().min(1),
});

export const completeNativeLoginSchema = z.object({
    provider: z.enum(["google", "discord"]),
    credential: z.string().min(1),
    verifier: z.string().min(43).max(128),
});

export const completeCodeLoginSchema = z.object({
    code: z.string().trim().min(1).max(256),
});

export const loginValidations = { completeAppLoginSchema, completeNativeLoginSchema, completeCodeLoginSchema };
