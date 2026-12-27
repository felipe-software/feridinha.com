import { useAnalyticsUser } from "@/analytics/useAnalyticsUser"
import { useLoginRequest } from "@/auth/loginRequest"
import HomeScreen from "@/components/HomeScreen"
import OnboardingScreen from "@/components/onboarding/OnboardingScreen"
import { syncHistory } from "@/history/store"
import { useResume } from "@/launch/useResume"
import { receivePractice, useOnboardingStep } from "@/onboarding/step"

const MainScreen = () => {
    const link = useLoginRequest()
    const savedStep = useOnboardingStep()
    const step = link ? "login" : savedStep

    useAnalyticsUser()
    useResume(() => {
        syncHistory()
        receivePractice()
    })

    if (step === "closed") return <HomeScreen />
    return <OnboardingScreen step={step} link={link} />
}

export default MainScreen
