import z from "zod";

export const uploadLinkSchema = z.object({
    link: z.string().trim().min(1).max(500).url(),
    client: z.enum(["extension"]).optional(),
});

export const createLargeUploadSchema = z.object({
    filename: z.string().min(1).max(255),
    size: z.number().int().positive(),
});

export const uploadValidations = { uploadLinkSchema, createLargeUploadSchema };
