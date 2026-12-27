import logger from "@/config/logger";
import constants from "@/constants";
import database from "@/services/database";
import { wooviService } from "@/services/woovi";
import type { GgPlan, User } from "@prisma/client";
import crypto from "crypto";

export const getLargeLimits = ({ role, ggUntil }: Pick<User, "role" | "ggUntil">) => {
    const hasGg = ggUntil !== null && ggUntil > new Date();
    if (hasGg) return { file: constants.gg.storage, storage: constants.gg.storage };
    return { file: constants.upload.fileLimitPerRole[role], storage: 0 };
};

export const mergeGgUntil = (first: Date | null, second: Date | null) => {
    if (!first || !second) return first ?? second;
    const [earlier, later] = first < second ? [first, second] : [second, first];
    const remainingOfEarlier = Math.max(0, earlier.getTime() - Date.now());
    return new Date(later.getTime() + remainingOfEarlier);
};

export const createGgPayment = async (userId: string, plan: GgPlan) => {
    const id = crypto.randomUUID();
    const amount = constants.gg.plans[plan].price;
    const charge = await wooviService.createCharge({ correlationID: id, value: amount, comment: "Feridinha GG" });
    await database.ggPayment.create({ data: { id, userId, plan, amount } });
    const expiresIn = Math.floor((Date.parse(charge.expiresDate) - Date.now()) / 1000);
    return { id, brCode: charge.brCode, qrCodeImage: charge.qrCodeImage, expiresIn };
};

export const settleGgPayment = async (id: string) => {
    const charge = await wooviService.getCharge(id);
    if (charge.status !== "COMPLETED") return false;

    await database.$transaction(async (tx) => {
        const [payment] = await tx.ggPayment.updateManyAndReturn({
            where: { id, paidAt: null, amount: charge.value },
            data: { paidAt: new Date() },
        });
        if (!payment) return;

        const { months } = constants.gg.plans[payment.plan];
        const updatedUsers = await tx.$executeRaw`
            UPDATE "User"
            SET "ggUntil" = GREATEST("ggUntil", now() AT TIME ZONE 'UTC') + make_interval(months => ${months}::int)
            WHERE "id" = ${payment.userId}
        `;
        if (updatedUsers !== 1) throw new Error(`GG payment ${id} has no user to receive the plan`);
        logger.info({ msg: "Pagamento do GG confirmado", payment: id, plan: payment.plan, userId: payment.userId });
    });
    return true;
};
