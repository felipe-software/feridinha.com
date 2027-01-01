import { StyledText } from "app-controls"
import { useSafeAreaInsets, View } from "nitro-ui-renderer"
import type { ReactNode } from "react"

type Props = { title: string; text?: string; children: ReactNode }

const KeysMessage = ({ title, text, children }: Props) => {
    const { bottom } = useSafeAreaInsets()
    return (
        <View
            layout={{
                flex: 1,
                justifyContent: "flex-end",
                gap: 28,
                paddingHorizontal: 16,
                paddingBottom: bottom + 24,
            }}
        >
            <View layout={{ gap: 12 }}>
                <StyledText
                    role="header"
                    text={title}
                    weight={800}
                    fontSize={44}
                    lineHeight={44}
                    tracking={-2}
                    maxScale={1.2}
                />
                {text && <StyledText text={text} fontSize={15} lineHeight={22} maxScale={1.3} />}
            </View>
            <View layout={{ gap: 8 }}>{children}</View>
        </View>
    )
}

export default KeysMessage
