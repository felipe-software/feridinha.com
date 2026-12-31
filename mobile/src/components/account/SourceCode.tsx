import { StyledText, Touchable } from "app-controls"
import { openRepository } from "@/components/account/openRepository"
import Icon from "@/components/ui/Icon"
import { REPOSITORY } from "@/config"
import { messages } from "@/i18n"
import githubIcon from "@/icons/github.svg"
import { colors } from "@/theme/colors"

const REPOSITORY_NAME = "feridinha.com"

const SourceCode = () => (
    <Touchable
        role="button"
        label={`${REPOSITORY_NAME}, ${messages.sourceCode}`}
        ripple={colors.ripple}
        onPress={() => openRepository(REPOSITORY)}
        layout={{ alignSelf: "center", alignItems: "center", paddingVertical: 12, paddingHorizontal: 20 }}
        style={{ cornerRadius: 18 }}
    >
        <Icon image={githubIcon} size={36} />
        <StyledText
            role="hidden"
            text={REPOSITORY_NAME}
            weight={700}
            fontSize={15}
            lineHeight={20}
            maxScale={1.3}
            layout={{ marginTop: 8 }}
        />
        <StyledText
            role="hidden"
            text={messages.sourceCode}
            color={colors.listMuted}
            fontSize={12}
            lineHeight={16}
            maxScale={1.3}
        />
    </Touchable>
)

export default SourceCode
