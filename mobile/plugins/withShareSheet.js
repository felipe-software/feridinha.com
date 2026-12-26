const { AndroidConfig, withAndroidManifest } = require("expo/config-plugins")

const STORAGE_PERMISSION = "android.permission.WRITE_EXTERNAL_STORAGE"
const LAST_SDK_WITHOUT_SCOPED_STORAGE = "28"

module.exports = (config) =>
    withAndroidManifest(config, (config) => {
        const { modResults } = config
        const activity = AndroidConfig.Manifest.getMainActivityOrThrow(modResults)
        activity["meta-data"] = [
            ...(activity["meta-data"] ?? []),
            { $: { "android:name": "android.app.shortcuts", "android:resource": "@xml/share_targets" } },
        ]

        const storage = modResults.manifest["uses-permission"]?.find(
            ({ $ }) => $["android:name"] === STORAGE_PERMISSION,
        )
        if (storage) {
            storage.$["android:maxSdkVersion"] = LAST_SDK_WITHOUT_SCOPED_STORAGE
            storage.$["tools:replace"] = "android:maxSdkVersion"
            AndroidConfig.Manifest.ensureToolsAvailable(modResults)
        }
        return config
    })
