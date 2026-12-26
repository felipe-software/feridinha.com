import { SafeAreaProvider } from "react-native-safe-area-context"
import ImportSheet from "@/components/ImportSheet"

const ShareSheet = ({ sharedText }: { sharedText?: string }) => (
    <SafeAreaProvider>
        <ImportSheet sharedText={sharedText} />
    </SafeAreaProvider>
)

export default ShareSheet
