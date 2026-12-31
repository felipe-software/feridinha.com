import { StyledText } from "app-controls"
import { View } from "nitro-ui-renderer"
import type { ReactNode } from "react"
import GlyphButton from "@/components/ui/GlyphButton"
import { messages } from "@/i18n"
import backIcon from "@/icons/solar/arrow-left-linear.svg"

type Props = { title: string; onBack: () => void; children?: ReactNode }

const ScreenHeader = ({ title, onBack, children }: Props) => (
    <View
        layout={{
            height: 52,
            flexDirection: "row",
            alignItems: "center",
            gap: 4,
            paddingRight: 16,
            paddingLeft: 4,
        }}
    >
        <GlyphButton icon={backIcon} label={messages.back} onPress={onBack} />
        <StyledText
            role="header"
            text={title}
            weight={700}
            fontSize={18}
            lineHeight={28}
            maxScale={1.3}
            lines={1}
            layout={{ flex: 1 }}
        />
        {children}
    </View>
)

export default ScreenHeader
