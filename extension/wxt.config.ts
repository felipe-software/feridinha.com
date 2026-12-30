import { defineConfig } from "wxt"
import { SITES } from "./utils/config"

export default defineConfig({
    manifestVersion: 3,
    zip: { excludeSources: ["store/**"] },
    manifest: ({ browser }) => ({
        name: browser === "firefox" ? "__MSG_nameFirefox__" : "__MSG_name__",
        description: "__MSG_description__",
        default_locale: "en",
        action: {},
        permissions: ["storage", "clipboardWrite"],
        host_permissions: Object.values(SITES).map(({ apiUrl }) => `${apiUrl}/*`),
        browser_specific_settings: {
            gecko: {
                id: "extension@feridinha.com",
                strict_min_version: "140.0",
                data_collection_permissions: {
                    required: ["browsingActivity", "authenticationInfo"],
                },
            },
            gecko_android: { strict_min_version: "142.0" },
        },
    }),
})
