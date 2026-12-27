import { StyledText } from "app-controls"
import { Image, View } from "nitro-ui-renderer"
import PersonTarget from "@/components/onboarding/PersonTarget"
import ShareTarget, { TARGET_SIZE, TARGET_WIDTH } from "@/components/onboarding/ShareTarget"
import Icon from "@/components/ui/Icon"
import { useMotion } from "@/hooks/useMotion"
import { messages } from "@/i18n"
import discordIcon from "@/icons/discord.svg"
import facebookIcon from "@/icons/facebook.svg"
import gmailIcon from "@/icons/gmail.svg"
import linkedinIcon from "@/icons/linkedin.svg"
import mutedLogo from "@/icons/logo-muted.svg"
import messengerIcon from "@/icons/messenger.svg"
import moreIcon from "@/icons/more.svg"
import snapchatIcon from "@/icons/snapchat.svg"
import telegramIcon from "@/icons/telegram.svg"
import whatsappIcon from "@/icons/whatsapp.svg"
import { colors } from "@/theme/colors"
import { EASE } from "@/theme/motion"

const PADDING = 10
const ROW_TOP = 206
const ICON_SIZE = 28
const LOGO_SIZE = 36
const DRAG = { duration: 900, curve: EASE.drag }
const PEOPLE_APPS = [whatsappIcon, telegramIcon, messengerIcon]
const APPS = [
    whatsappIcon,
    facebookIcon,
    messengerIcon,
    telegramIcon,
    gmailIcon,
    discordIcon,
    snapchatIcon,
    linkedinIcon,
]

export const APP_ROW_CENTER = ROW_TOP + TARGET_SIZE / 2
export const MORE_BUTTON_INSET = PADDING + TARGET_WIDTH / 2

type Props = { width: number; hasMoreButton: boolean; isAtEnd: boolean }

const DemoShareList = ({ width, hasMoreButton, isAtEnd }: Props) => {
    const rowWidth = TARGET_WIDTH * (APPS.length + 1) + PADDING * 2
    const row = useMotion({ x: isAtEnd ? Math.min(0, width - rowWidth) : 0 }, DRAG)
    return (
        <>
            <View
                layout={{
                    position: "absolute",
                    top: 30,
                    right: 16,
                    left: 16,
                    height: 56,
                    justifyContent: "center",
                    paddingHorizontal: 16,
                }}
                style={{ background: colors.listField, cornerRadius: 16 }}
            >
                <StyledText
                    role="hidden"
                    text="instagram.com/reel/patinhos"
                    color={colors.listText}
                    fontSize={14}
                    lineHeight={20}
                    maxScale={1}
                    lines={1}
                />
            </View>
            <View
                layout={{
                    position: "absolute",
                    top: 108,
                    right: PADDING,
                    left: PADDING,
                    flexDirection: "row",
                    justifyContent: "space-between",
                }}
            >
                <ShareTarget isRound>
                    <Image image={mutedLogo} layout={{ width: LOGO_SIZE, height: LOGO_SIZE }} />
                </ShareTarget>
                {PEOPLE_APPS.map((app, i) => (
                    <PersonTarget key={i} app={app} />
                ))}
            </View>
            <View
                ref={row}
                layout={{
                    position: "absolute",
                    top: ROW_TOP,
                    left: 0,
                    width: rowWidth,
                    flexDirection: "row",
                    paddingHorizontal: PADDING,
                }}
            >
                {APPS.map((app, i) => (
                    <ShareTarget key={i}>
                        <Icon image={app} size={ICON_SIZE} color={colors.listGlyph} />
                    </ShareTarget>
                ))}
                {hasMoreButton && (
                    <ShareTarget background={colors.white} borderColor={colors.listTile} label={messages.more}>
                        <Icon image={moreIcon} size={ICON_SIZE} color={colors.listText} />
                    </ShareTarget>
                )}
            </View>
        </>
    )
}

export default DemoShareList
