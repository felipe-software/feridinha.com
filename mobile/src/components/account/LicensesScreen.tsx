import { ScrollView, ScrollViewContent, useSafeAreaInsets, View } from "nitro-ui-renderer"
import { LICENSES } from "@/components/account/licenses"
import MenuCard from "@/components/account/MenuCard"
import MenuItem from "@/components/account/MenuItem"
import { openRepository } from "@/components/account/openRepository"
import ScreenHeader from "@/components/ui/ScreenHeader"
import { messages } from "@/i18n"
import { useBack } from "@/launch/useBack"
import { colors } from "@/theme/colors"

const LicensesScreen = ({ onClose }: { onClose: () => void }) => {
    const { top, bottom } = useSafeAreaInsets()

    useBack(onClose)

    return (
        <View layout={{ flex: 1, paddingTop: top }} style={{ background: colors.baseDark }}>
            <ScreenHeader title={messages.licenses} onBack={onClose} />
            <ScrollView showsVerticalScrollIndicator={false} layout={{ flex: 1 }}>
                <ScrollViewContent layout={{ paddingTop: 8, paddingHorizontal: 16, paddingBottom: bottom + 16 }}>
                    <MenuCard>
                        {LICENSES.map(({ name, kind, license, repository }) => (
                            <MenuItem
                                key={name}
                                label={name}
                                detail={`${kind}, ${license}`}
                                onPress={() => openRepository(repository)}
                            />
                        ))}
                    </MenuCard>
                </ScrollViewContent>
            </ScrollView>
        </View>
    )
}

export default LicensesScreen
