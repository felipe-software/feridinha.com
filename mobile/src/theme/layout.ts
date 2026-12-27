import type { SharedViewProps } from "nitro-ui-renderer"

type Layout = NonNullable<SharedViewProps["layout"]>

export const FILL: Layout = { position: "absolute", top: 0, right: 0, bottom: 0, left: 0 }
