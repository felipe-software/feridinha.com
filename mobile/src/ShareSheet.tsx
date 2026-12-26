import { Host, ModalBottomSheet } from "@expo/ui/jetpack-compose"
import { BackHandler, StyleSheet } from "react-native"
import ImportPanel from "@/components/ImportPanel"
import { colors, materialTheme } from "@/theme"

const ShareSheet = ({ sharedText }: { sharedText?: string }) => (
    <Host style={StyleSheet.absoluteFill} {...materialTheme}>
        <ModalBottomSheet
            skipPartiallyExpanded
            containerColor={colors.base}
            contentColor={colors.foreground}
            onDismissRequest={() => BackHandler.exitApp()}
        >
            <ImportPanel sharedText={sharedText} />
        </ModalBottomSheet>
    </Host>
)

export default ShareSheet
