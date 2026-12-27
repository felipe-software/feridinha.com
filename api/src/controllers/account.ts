import logger from "@/config/logger";
import { deleteAccount } from "@/services/account/deleteAccount";
import { deletePendingFiles } from "@/services/account/files";
import type { RequestHandler } from "express";

const deleteMyAccount: RequestHandler = async (req, res) => {
    if (req.headers["token"]) {
        return res.status(403).error(req.t("account.sessionRequired"), "session_required");
    }

    const userId = req.session.user!.id;
    await deleteAccount(userId);
    logger.info({ msg: "Conta excluída", userId });
    res.success(req.t("account.deleted"), null, "account_deleted");

    deletePendingFiles().catch((error) => {
        logger.error({ msg: "Erro ao deletar arquivos de contas excluídas", error });
    });
};

const accountController = { deleteMyAccount };

export default accountController;
