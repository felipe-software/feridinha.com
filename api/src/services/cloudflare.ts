import { myEnv } from "@/config/env";
import logger from "@/config/logger";
import { SITES, THELITTLEF_ZONE_ID } from "@/config/sites";

import axios from "axios";

const PURGE_TARGETS = [
    { zoneId: myEnv.CLOUDFLARE_PURGE_ZONE_ID, cdnUrl: SITES.feridinha.cdnUrl },
    { zoneId: THELITTLEF_ZONE_ID, cdnUrl: SITES.thelittlef.cdnUrl },
];
const isDisabled = !myEnv.CLOUDFLARE_PURGE_CACHE_TOKEN || !myEnv.CLOUDFLARE_PURGE_ZONE_ID;
export const acceptAnyStatus = () => true;

const apiClient = axios.create({
    baseURL: "https://api.cloudflare.com/client/v4",
    headers: {
        Authorization: `Bearer ${myEnv.CLOUDFLARE_PURGE_CACHE_TOKEN}`,
    },
    validateStatus: acceptAnyStatus,
});

export const purgeCacheFromCdn = async (
    filename: string,
    client: Pick<typeof apiClient, "post"> = apiClient,
    disabled = isDisabled,
): Promise<boolean> => {
    if (disabled) {
        logger.warn(`Cloudflare API is disabled, can't cache from ${filename}`);
        return false;
    }
    const purgeTarget = async ({ zoneId, cdnUrl }: (typeof PURGE_TARGETS)[number]) => {
        const url = `${cdnUrl}/${filename}`;
        logger.info({ msg: "Deletando cache de CDN", url, filename });

        const response = await client.post(`/zones/${zoneId}/purge_cache`, { files: [url] });
        const isPurged = Boolean(response.data?.success);
        if (!isPurged) {
            logger.error({ zoneId, msg: "Erro ao tentar apagar cache da cloudflare", filename, url });
        }
        return isPurged;
    };

    const results = await Promise.all(PURGE_TARGETS.map(purgeTarget));
    return results.every(Boolean);
};

const cloudflare = { purgeCacheFromCdn };
export default cloudflare;
