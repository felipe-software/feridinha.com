import z from "zod";

export const uploadLinkSchema = z.object({
    link: z.string().trim().min(1).max(500).url(),
    client: z.enum(["extension"]).optional(),
});

export const uploadValidations = { uploadLinkSchema };
