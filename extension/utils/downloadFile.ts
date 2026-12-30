import { SITES } from "@/utils/config"
import type { FileRequest } from "@/utils/messages"
import { getSiteByHost } from "@/utils/site"

const REVOKE_DELAY = 60_000

export const fetchFile = async ({ fileName, siteId }: FileRequest) => {
    const response = await fetch(`${SITES[siteId].filesUrl}/${fileName}`)
    return response.ok ? response.blob() : null
}

const getFile = (request: FileRequest): Promise<Blob | null> =>
    import.meta.env.FIREFOX ? browser.runtime.sendMessage(request) : fetchFile(request)

export const downloadFile = async (url: string) => {
    const { hostname, pathname } = new URL(url)
    const fileName = pathname.split("/").at(-1)!
    const file = await getFile({ fileName, siteId: getSiteByHost(hostname).id })
    if (!file) throw new Error()

    const anchor = document.createElement("a")
    anchor.href = URL.createObjectURL(file)
    anchor.download = fileName
    anchor.click()
    setTimeout(() => URL.revokeObjectURL(anchor.href), REVOKE_DELAY)
}
