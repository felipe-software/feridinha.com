import env from "@/config/env";
import database from "@/services/database";
import { createHash, timingSafeEqual } from "crypto";

export const DEMO_USER_ID = "demo-user";

const hash = (value: string) => createHash("sha256").update(value).digest();

export const isAccessCodeValid = (code: string) => {
    if (!env.APP_ACCESS_CODE) return false;
    return timingSafeEqual(hash(env.APP_ACCESS_CODE), hash(code));
};

export const findOrCreateDemoUser = () =>
    database.user.upsert({
        where: { id: DEMO_USER_ID },
        update: {},
        create: {
            id: DEMO_USER_ID,
            name: "Feridinha Demo",
            profileImage: new URL("/android-chrome-512x512.png", env.CLIENT_URL).toString(),
        },
    });
