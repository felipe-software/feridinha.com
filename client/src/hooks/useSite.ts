import { SITES, type SiteId } from "@/config/sites"
import { createContext, useContext } from "react"

export const SiteContext = createContext<SiteId>("feridinha")

const useSite = () => SITES[useContext(SiteContext)]

export default useSite
