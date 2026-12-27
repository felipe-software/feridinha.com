import z from "zod";

export const suggestHighlightSchema = z.object({
    name: z.string().min(1).max(100),
    credit: z.string().trim().max(40).optional(),
    isNameHidden: z.boolean().optional(),
});

export const highlightValidations = { suggestHighlightSchema };
