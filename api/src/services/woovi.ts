import env from "@/config/env";
import axios from "axios";
import { z } from "zod";

const CHARGE_EXPIRATION_SECONDS = 60 * 60;

const chargeSchema = z.object({
    charge: z.object({
        value: z.number(),
        status: z.string(),
        brCode: z.string(),
        qrCodeImage: z.string(),
        expiresDate: z.string(),
    }),
});

export const isWooviEnabled = Boolean(env.WOOVI_APP_ID);

const client = axios.create({
    baseURL: `${env.WOOVI_API_URL}/api/v1`,
    headers: { Authorization: env.WOOVI_APP_ID },
    timeout: 10_000,
});

const createCharge = async (charge: { correlationID: string; value: number; comment: string }) => {
    const { data } = await client.post("/charge", { ...charge, expiresIn: CHARGE_EXPIRATION_SECONDS });
    return chargeSchema.parse(data).charge;
};

const getCharge = async (correlationID: string) => {
    const { data } = await client.get(`/charge/${correlationID}`);
    return chargeSchema.parse(data).charge;
};

export const wooviService = { createCharge, getCharge };
