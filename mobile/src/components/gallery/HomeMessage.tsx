import { StyledText } from "app-controls"
import { View } from "nitro-ui-renderer"
import type { ReactNode } from "react"
import GhostGrid from "@/components/gallery/GhostGrid"

type Props = { title: string; bottomSpace: number; children?: ReactNode }

const HomeMessage = ({ title, bottomSpace, children }: Props) => (
    <View
        layout={{
            flex: 1,
            justifyContent: "flex-end",
            gap: 28,
            overflow: "hidden",
            paddingHorizontal: 16,
            paddingBottom: bottomSpace,
        }}
    >
        <GhostGrid />
        <StyledText
            role="header"
            text={title}
            weight={800}
            fontSize={44}
            lineHeight={44}
            tracking={-2}
            maxScale={1.2}
        />
        {children}
    </View>
)

export default HomeMessage
