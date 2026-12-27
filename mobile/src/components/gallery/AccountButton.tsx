import { Pressable } from "react-native"
import Avatar from "@/components/gallery/Avatar"
import { messages } from "@/i18n"
import { colors } from "@/theme"

type Props = { image?: string; onPress: () => void }

const AccountButton = ({ image, onPress }: Props) => (
    <Pressable
        accessibilityRole="button"
        accessibilityLabel={messages.account}
        android_ripple={{ color: colors.listMuted, foreground: true }}
        onPress={onPress}
        className="overflow-hidden rounded-full"
    >
        <Avatar image={image} />
    </Pressable>
)

export default AccountButton
