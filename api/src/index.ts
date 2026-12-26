import { myEnv } from "@/config/env";
import logger from "@/config/logger";
import app from "./app";
import tmpUtils from "@/utils/tmp";
import { trackLargeStorageUsage } from "@/services/largeFileMetrics";
import { removeStaleLargeUploads } from "@/services/largeUpload";
import { redisClient } from "@/services/redis";

if (import.meta.main) {
    tmpUtils.ensureDirsExist();
    app.listen(myEnv.PORT, () => {
        logger.info(`Servidor rodando em ${myEnv.PORT}`);
    });

    removeStaleLargeUploads();
    setInterval(removeStaleLargeUploads, 5 * 60 * 1000);

    trackLargeStorageUsage();
    setInterval(trackLargeStorageUsage, 60 * 60 * 1000);

    setInterval(() => {
        Bun.gc(true);
    }, 5 * 60 * 1000); // Fixes pm2 memory leak issues with custom interpreter xdddd GOD PLEASE HELP ME BECAUSE I SINNED
}

export default app;
