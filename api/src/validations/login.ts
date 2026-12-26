import z from "zod";

export const completeAppLoginSchema = z.object({
    ticket: z.string().min(1),
    verifier: z.string().min(1),
});

export const loginValidations = { completeAppLoginSchema };
