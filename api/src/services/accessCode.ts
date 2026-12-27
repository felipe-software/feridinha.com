import env from "@/config/env";
import database from "@/services/database";
import { createHash, timingSafeEqual } from "crypto";

export const DEMO_USER_NAME = "Feridinha Demo";

const hash = (value: string) => createHash("sha256").update(value).digest();

export const isAccessCodeValid = (code: string) => {
    if (!env.APP_ACCESS_CODE) return false;
    return timingSafeEqual(hash(env.APP_ACCESS_CODE), hash(code));
};

const findDemoUser = () =>
    database.user.findFirst({
        where: { name: DEMO_USER_NAME, oauthAccounts: { none: {} } },
        orderBy: { createdAt: "asc" },
    });

export const findOrCreateDemoUser = async () =>
    (await findDemoUser()) ??
    database.user.create({
        data: {
            name: DEMO_USER_NAME,
            profileImage: new URL("/android-chrome-512x512.png", env.CLIENT_URL).toString(),
        },
    });
