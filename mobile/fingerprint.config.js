/** @type {import('expo/fingerprint').Config} */
const config = {
    sourceSkips: ["PackageJsonAndroidAndIosScriptsIfNotContainRun", "ExpoConfigVersions"],
    ignorePaths: ["android/**/*", "ios/**/*"],
}

module.exports = config
