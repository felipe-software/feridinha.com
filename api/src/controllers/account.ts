import logger from "@/config/logger";
import { getRequestSite } from "@/config/sites";
import { deleteAccount } from "@/services/account/deleteAccount";
import posthog from "@/services/posthog";
import type { RequestHandler } from "express";

const deleteMyAccount: RequestHandler = async (req, res) => {
    if (req.headers["token"]) {
        return res.status(403).error(req.t("account.sessionRequired"), "session_required");
    }

    const userId = req.session.user!.id;
    const deleted = await deleteAccount(userId);
    if (deleted) {
        const { name, files } = deleted;
        posthog.capture(userId, "account_deleted", {
            deleted_name: name,
            file_count: files.length,
            files,
            site: getRequestSite(req).id,
        });
        logger.info({ msg: "Conta excluída", userId, name });
    }
    res.success(req.t("account.deleted"), null, "account_deleted");
};

const accountController = { deleteMyAccount };

export default accountController;
