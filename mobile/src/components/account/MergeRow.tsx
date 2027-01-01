import { View } from "nitro-ui-renderer"
import type { ReactNode } from "react"
import IdentityText from "@/components/account/IdentityText"
import { CARD_SIDE } from "@/components/account/MenuCard"

type Props = { name: string; detail: string; children: ReactNode }

const MergeRow = ({ name, detail, children }: Props) => (
    <View
        layout={{
            flexDirection: "row",
            alignItems: "center",
            gap: 12,
            paddingVertical: 8,
            paddingHorizontal: CARD_SIDE,
        }}
    >
        {children}
        <IdentityText name={name} detail={detail} />
    </View>
)

export default MergeRow
