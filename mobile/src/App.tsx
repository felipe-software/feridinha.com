import { StatusBar } from "expo-status-bar"
import { GestureHandlerRootView } from "react-native-gesture-handler"
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context"
import { withUniwind } from "uniwind"
import { useLoginRequest } from "@/auth/loginRequest"
import HomeScreen from "@/components/HomeScreen"
import OnboardingScreen from "@/components/onboarding/OnboardingScreen"
import { useOnboardingStep } from "@/onboarding/step"

const Screen = withUniwind(SafeAreaView)

const App = () => {
    const link = useLoginRequest()
    const savedStep = useOnboardingStep()
    const step = link ? "login" : savedStep
    return (
        <GestureHandlerRootView>
            <SafeAreaProvider>
                <StatusBar style="light" />
                {step === "closed" ? (
                    <Screen className="flex-1 bg-base-dark p-4">
                        <HomeScreen />
                    </Screen>
                ) : (
                    <OnboardingScreen step={step} link={link} />
                )}
            </SafeAreaProvider>
        </GestureHandlerRootView>
    )
}

export default App
