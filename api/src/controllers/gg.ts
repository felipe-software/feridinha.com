import logger from "@/config/logger";
import constants from "@/constants";
import database from "@/services/database";
import { createGgPayment, settleGgPayment } from "@/services/gg";
import { isLargeStorageEnabled } from "@/services/s3";
import { isWooviEnabled } from "@/services/woovi";
import { publicErrorDetails } from "@/utils/httpErrors";
import { tryP } from "@/utils/promises";
import type { WooviWebhookBody } from "@/validations/gg";
import type { GgPlan } from "@prisma/client";
import type { RequestHandler } from "express";

const requireGg: RequestHandler = (req, res, next) => {
    if (isWooviEnabled && isLargeStorageEnabled) return next();
    return res.status(503).error(req.t("gg.unavailable"), "gg_unavailable");
};

const listPlans: RequestHandler = (_req, res) => {
    const plans = Object.entries(constants.gg.plans).map(([id, plan]) => ({ id, ...plan }));
    return res.success(null, plans);
};

const createPayment: RequestHandler = async (req, res) => {
    const { plan } = req.body as { plan: GgPlan };
    const [error, payment] = await tryP(createGgPayment(req.session.user!.id, plan));
    if (error) {
        logger.error({ msg: "Falha ao criar cobrança do GG", error: publicErrorDetails(error) });
        return res.status(502).error(req.t("gg.paymentFailed"), "gg_payment_failed");
    }
    return res.success(null, payment);
};

const getPayment: RequestHandler = async (req, res) => {
    const { id } = req.params as { id: string };
    const payment = await database.ggPayment.findFirst({ where: { id, userId: req.session.user!.id } });
    if (!payment) return res.status(404).error(req.t("gg.paymentNotFound"), "gg_payment_not_found");
    if (payment.paidAt) return res.success(null, { isPaid: true });

    const [error, isPaid] = await tryP(settleGgPayment(id));
    if (error) logger.error({ msg: "Falha ao consultar cobrança do GG", payment: id, error: publicErrorDetails(error) });
    return res.success(null, { isPaid: Boolean(isPaid) });
};

const receiveWebhook: RequestHandler = async (req, res) => {
    const { charge } = req.body as WooviWebhookBody;
    const payment = charge && (await database.ggPayment.findUnique({ where: { id: charge.correlationID } }));
    if (payment && !payment.paidAt) await settleGgPayment(payment.id);
    return res.success(null);
};

export default { requireGg, listPlans, createPayment, getPayment, receiveWebhook };
