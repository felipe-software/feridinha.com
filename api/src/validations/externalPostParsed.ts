import z from "zod";

const httpsUrl = z
    .string()
    .url()
    .refine((url) => url.startsWith("https://"), {
        message: "URL must use HTTPS",
    });

export const instagramParsedSchema = z.object({
    contentUrl: httpsUrl,
    contentType: z.enum(["VIDEO", "IMAGE"]),
    title: z.string().optional(),
    description: z.string().optional(),
});

const instagramMediaSchema = z.object({
    video_versions: z.array(z.object({ url: httpsUrl })).nullish(),
    image_versions2: z.object({ candidates: z.array(z.object({ url: httpsUrl })) }).nullish(),
});

export const instagramPageMediaSchema = instagramMediaSchema.extend({
    carousel_media: z.array(instagramMediaSchema).nullish(),
    user: z.object({ username: z.string() }).nullish(),
    caption: z.object({ text: z.string() }).nullish(),
});

export const tiktokParsedSchema = z.object({
    contentUrl: httpsUrl,
    contentType: z.enum(["VIDEO", "IMAGE"]),
    title: z.string().optional(),
    description: z.string().optional(),
});

export const redditParsedSchema = z.object({
    contentUrl: httpsUrl,
    contentType: z.enum(["VIDEO", "IMAGE"]),
    title: z.string().optional(),
    description: z.string().optional(),
});
export const twitterParsedSchema = z.object({
    contentUrl: httpsUrl,
    contentType: z.enum(["VIDEO", "IMAGE"]),
    title: z.string().optional(),
    description: z.string().optional(),
});

export type TwitterParsed = z.infer<typeof twitterParsedSchema>;
export type InstagramParsed = z.infer<typeof instagramParsedSchema>;
export type TiktokParsed = z.infer<typeof tiktokParsedSchema>;
export type RedditParsed = z.infer<typeof redditParsedSchema>;
