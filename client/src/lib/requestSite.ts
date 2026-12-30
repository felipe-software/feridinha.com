import { getSiteByHost } from "@/config/sites"
import { headers } from "next/headers"

export const getRequestSite = async () => getSiteByHost((await headers()).get("host"))
