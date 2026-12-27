import { Text } from "react-native"

const DayTitle = ({ label }: { label: string }) => (
    <Text
        accessibilityRole="header"
        maxFontSizeMultiplier={1.3}
        className="px-4 pt-4.5 pb-2.5 font-sans text-[15px] font-bold text-foreground"
    >
        {label}
    </Text>
)

export default DayTitle
