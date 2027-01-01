import { StyledText } from "app-controls"
import { useSafeAreaInsets, View } from "nitro-ui-renderer"
import Avatar from "@/components/account/Avatar"
import type { History } from "@/history/types"
import { languageTag, messages } from "@/i18n"
import { colors, fade } from "@/theme/colors"

const TINT = 0.32

const formatMonth = (date: string) => new Date(date).toLocaleDateString(languageTag, { month: "long", year: "numeric" })

type Props = { history?: History; isLoading: boolean }

const ProfileHeader = ({ history, isLoading }: Props) => {
    const { top } = useSafeAreaInsets()
    const user = history?.user
    const facts = [
        history && messages.fileCount(history.uploads.length),
        user?.createdAt && messages.memberSince(formatMonth(user.createdAt)),
    ].filter(Boolean)

    return (
        <View
            layout={{
                flexDirection: "row",
                alignItems: "center",
                gap: 16,
                paddingTop: top + 28,
                paddingHorizontal: 16,
                paddingBottom: 28,
            }}
            style={{
                background: {
                    type: "linear-gradient",
                    colors: [fade(colors.purple, TINT), fade(colors.purple, 0)],
                },
            }}
        >
            <Avatar image={user?.profileImage} />
            <View layout={{ flex: 1, gap: 2 }}>
                <StyledText
                    role="header"
                    text={user?.name ?? (isLoading ? "" : messages.account)}
                    weight={800}
                    fontSize={28}
                    lineHeight={32}
                    tracking={-1}
                    maxScale={1.2}
                    lines={2}
                />
                {!!facts.length && <StyledText text={facts.join(" · ")} fontSize={14} lineHeight={20} maxScale={1.3} />}
            </View>
        </View>
    )
}

export default ProfileHeader
