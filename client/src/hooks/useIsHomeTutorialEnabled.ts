import { HOME_TUTORIAL_FLAG, IS_HOME_TUTORIAL_ENABLED } from "@/config/features"
import { useFeatureFlagEnabled } from "posthog-js/react"

const useIsHomeTutorialEnabled = () => {
    const isFlagEnabled = useFeatureFlagEnabled(HOME_TUTORIAL_FLAG) === true
    return IS_HOME_TUTORIAL_ENABLED || isFlagEnabled
}

export default useIsHomeTutorialEnabled
