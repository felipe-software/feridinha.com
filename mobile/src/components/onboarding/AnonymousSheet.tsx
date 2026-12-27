import { View } from "nitro-ui-renderer"
import AnonymousWarning from "@/components/onboarding/AnonymousWarning"
import OnboardingButton from "@/components/onboarding/OnboardingButton"
import ContentSheet from "@/components/sheet/ContentSheet"
import SheetTitle from "@/components/sheet/SheetTitle"
import { messages } from "@/i18n"

const WARNINGS = [messages.anonymousLimit, messages.anonymousHistory, messages.anonymousTransfer]

type Props = { onAccept: () => void; onClosed: () => void }

const AnonymousSheet = ({ onAccept, onClosed }: Props) => (
    <ContentSheet onClosed={onClosed}>
        {(close) => (
            <>
                <SheetTitle text={messages.anonymousTitle} />
                <View layout={{ gap: 10 }}>
                    {WARNINGS.map((warning) => (
                        <AnonymousWarning key={warning} text={warning} />
                    ))}
                </View>
                <View layout={{ gap: 8 }}>
                    <OnboardingButton tone="purple" label={messages.login} onPress={close} />
                    <OnboardingButton tone="quiet" label={messages.continueAnonymously} onPress={onAccept} />
                </View>
            </>
        )}
    </ContentSheet>
)

export default AnonymousSheet
