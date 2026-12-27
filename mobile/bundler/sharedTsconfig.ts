import type { BundlerPluginFactory } from "nitro-ui-bundler"
import { join } from "node:path"

const sharedTsconfig: BundlerPluginFactory = ({ root }) => ({
    name: "shared-tsconfig",
    options: (options) => ({ ...options, tsconfig: join(root, "tsconfig.json") }),
})

export default sharedTsconfig
