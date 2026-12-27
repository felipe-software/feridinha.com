import { myEnv } from "@/config/env";
import logger from "@/config/logger";
import cloudflare from "@/services/cloudflare";
import database from "@/services/database";
import { s3Service } from "@/services/s3";
import { tryP } from "@/utils/promises";

const BATCH_SIZE = 10;

const replaceFile = async (name: string) => {
    await s3Service.uploadFile({ from: myEnv.DELETE_REPLACER_PATH, to: name, isAbsolute: true });
    await cloudflare.purgeCacheFromCdn(name);
    await database.pendingFileDeletion.deleteMany({ where: { name } });
};

export const deletePendingFiles = async () => {
    let lastName = "";
    while (true) {
        const files = await database.pendingFileDeletion.findMany({
            where: { name: { gt: lastName } },
            orderBy: { name: "asc" },
            take: BATCH_SIZE,
        });
        if (!files.length) return;

        await Promise.all(
            files.map(async ({ name }) => {
                const [error] = await tryP(replaceFile(name));
                if (error) logger.error({ msg: "Erro ao deletar arquivo de conta excluída", name, error });
            }),
        );
        lastName = files.at(-1)!.name;
    }
};
