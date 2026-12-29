import { ONBOARDING_URL } from "@/utils/config"

document.title = browser.runtime.getManifest().name
location.replace(ONBOARDING_URL)
