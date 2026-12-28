import z from "zod";

export const suggestHighlightSchema = z.object({
    name: z.string().min(1).max(100),
    credit: z.string().trim().max(40).optional(),
    isNameHidden: z.boolean().optional(),
});

export const likeHighlightSchema = z.object({
    name: z.string().min(1).max(100),
    distinctId: z.string().min(1).max(200),
    isLiked: z.boolean(),
});

export const highlightValidations = { suggestHighlightSchema, likeHighlightSchema };
