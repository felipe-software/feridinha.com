import { View, type ViewRef } from "nitro-ui-renderer"
import type { Ref } from "react"
import { colors } from "@/theme/colors"

const SIZE = 72

const TapRing = ({ ref }: { ref: Ref<ViewRef> }) => (
    <View
        ref={ref}
        layout={{
            position: "absolute",
            top: -SIZE / 2,
            left: -SIZE / 2,
            width: SIZE,
            height: SIZE,
            borderWidth: 4,
        }}
        style={{ borderColor: colors.purple, cornerRadius: SIZE / 2 }}
    />
)

export default TapRing
