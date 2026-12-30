import { getSession } from "@/utils/site"

document.title = browser.runtime.getManifest().name
getSession().then(({ site }) => location.replace(site.onboardingUrl))
