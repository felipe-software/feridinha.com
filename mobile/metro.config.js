const path = require("path")
const { getDefaultConfig } = require("expo/metro-config")
const { withUniwindConfig } = require("uniwind/metro")

const config = getDefaultConfig(__dirname)
config.watchFolders = [...(config.watchFolders ?? []), path.resolve(__dirname, "../extension/utils")]

module.exports = withUniwindConfig(config, {
    cssEntryFile: "./src/global.css",
    dtsFile: "./src/uniwind-types.d.ts",
})
