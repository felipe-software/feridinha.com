import { StatusBar } from "expo-status-bar"
import { GestureHandlerRootView } from "react-native-gesture-handler"
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context"
import { withUniwind } from "uniwind"
import { useLoginRequest } from "@/auth/loginRequest"
import HomeScreen from "@/components/HomeScreen"
import LoginScreen from "@/components/LoginScreen"
import OnboardingScreen from "@/components/onboarding/OnboardingScreen"
import { useOnboardingStep } from "@/onboarding/step"

const Screen = withUniwind(SafeAreaView)

const App = () => {
    const link = useLoginRequest()
    const step = useOnboardingStep()
    const isLearning = !link && step !== "closed"
    return (
        <GestureHandlerRootView>
            <SafeAreaProvider>
                <StatusBar style="light" />
                {isLearning ? (
                    <OnboardingScreen step={step} />
                ) : (
                    <Screen className="flex-1 bg-base-dark p-4">
                        {link ? <LoginScreen link={link} /> : <HomeScreen />}
                    </Screen>
                )}
            </SafeAreaProvider>
        </GestureHandlerRootView>
    )
}

export default App
