import logger from "@/config/logger";
import { deleteAccount } from "@/services/account/deleteAccount";
import posthog from "@/services/posthog";
import type { RequestHandler } from "express";

const deleteMyAccount: RequestHandler = async (req, res) => {
    if (req.headers["token"]) {
        return res.status(403).error(req.t("account.sessionRequired"), "session_required");
    }

    const userId = req.session.user!.id;
    const files = await deleteAccount(userId);
    posthog.capture(userId, "account_deleted", { file_count: files.length, files });
    logger.info({ msg: "Conta excluída", userId });
    res.success(req.t("account.deleted"), null, "account_deleted");
};

const accountController = { deleteMyAccount };

export default accountController;
