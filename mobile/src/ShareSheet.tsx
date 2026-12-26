import { GestureHandlerRootView } from "react-native-gesture-handler"
import { SafeAreaProvider } from "react-native-safe-area-context"
import ImportSheet from "@/components/ImportSheet"

const ShareSheet = ({ sharedText }: { sharedText?: string }) => (
    <GestureHandlerRootView>
        <SafeAreaProvider>
            <ImportSheet sharedText={sharedText} />
        </SafeAreaProvider>
    </GestureHandlerRootView>
)

export default ShareSheet
