import { Touchable } from "app-controls"
import Avatar, { AVATAR_SIZE } from "@/components/gallery/Avatar"
import { messages } from "@/i18n"
import { colors } from "@/theme/colors"

type Props = { image?: string; onPress: () => void }

const AccountButton = ({ image, onPress }: Props) => (
    <Touchable
        role="button"
        label={messages.account}
        ripple={colors.listMuted}
        onPress={onPress}
        style={{ cornerRadius: AVATAR_SIZE / 2 }}
    >
        <Avatar image={image} />
    </Touchable>
)

export default AccountButton
