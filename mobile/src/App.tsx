import { StatusBar } from "expo-status-bar"
import { StyleSheet } from "react-native"
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context"
import { useLoginRequest } from "@/auth/loginRequest"
import HomeScreen from "@/components/HomeScreen"
import LoginScreen from "@/components/LoginScreen"
import { colors } from "@/theme"

const App = () => {
    const link = useLoginRequest()
    return (
        <SafeAreaProvider>
            <StatusBar style="light" />
            <SafeAreaView style={styles.screen}>{link ? <LoginScreen link={link} /> : <HomeScreen />}</SafeAreaView>
        </SafeAreaProvider>
    )
}

const styles = StyleSheet.create({
    screen: { flex: 1, padding: 16, backgroundColor: colors.baseDark },
})

export default App
