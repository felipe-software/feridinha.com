const { AndroidConfig, withAndroidManifest } = require("expo/config-plugins")

const STORAGE_PERMISSION = "android.permission.WRITE_EXTERNAL_STORAGE"
const LAST_SDK_WITHOUT_SCOPED_STORAGE = "28"
const DISPLAY_CHANGES = ["fontScale", "fontWeightAdjustment", "density"]

module.exports = (config) =>
    withAndroidManifest(config, (config) => {
        const { modResults } = config
        const activity = AndroidConfig.Manifest.getMainActivityOrThrow(modResults)
        const handledChanges = activity.$["android:configChanges"]?.split("|") ?? []
        activity.$["android:configChanges"] = [...new Set([...handledChanges, ...DISPLAY_CHANGES])].join("|")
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
