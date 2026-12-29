import { StyledText } from "app-controls"
import { Device } from "app-device"
import { View } from "nitro-ui-renderer"
import ShareTarget, { TARGET_HEIGHT, TARGET_SIZE } from "@/components/onboarding/ShareTarget"
import Icon from "@/components/ui/Icon"
import Logo from "@/components/ui/Logo"
import { useMotion } from "@/hooks/useMotion"
import { messages } from "@/i18n"
import bluetoothIcon from "@/icons/bluetooth.svg"
import chromeIcon from "@/icons/chrome.svg"
import discordIcon from "@/icons/discord.svg"
import driveIcon from "@/icons/drive.svg"
import dropboxIcon from "@/icons/dropbox.svg"
import evernoteIcon from "@/icons/evernote.svg"
import facebookIcon from "@/icons/facebook.svg"
import gmailIcon from "@/icons/gmail.svg"
import instagramIcon from "@/icons/instagram.svg"
import linkedinIcon from "@/icons/linkedin.svg"
import messengerIcon from "@/icons/messenger.svg"
import pinterestIcon from "@/icons/pinterest.svg"
import redditIcon from "@/icons/reddit-alien.svg"
import signalIcon from "@/icons/signal.svg"
import slackIcon from "@/icons/slack.svg"
import { colors } from "@/theme/colors"
import { EASE } from "@/theme/motion"

const COLUMNS = 4
const PADDING = 10
const GRID_TOP = 66
const ROW_GAP = 14
const ICON_SIZE = 28
const PRESS = { duration: 150, curve: EASE.standard }
const APPS = [
    bluetoothIcon,
    chromeIcon,
    discordIcon,
    dropboxIcon,
    evernoteIcon,
    facebookIcon,
    null,
    gmailIcon,
    driveIcon,
    instagramIcon,
    linkedinIcon,
    messengerIcon,
    pinterestIcon,
    redditIcon,
    signalIcon,
    slackIcon,
]
const FERIDINHA_INDEX = APPS.indexOf(null)

export const getFeridinhaPosition = (width: number) => ({
    x: PADDING + ((width - PADDING * 2) / COLUMNS) * ((FERIDINHA_INDEX % COLUMNS) + 0.5),
    y: GRID_TOP + (TARGET_HEIGHT + ROW_GAP) * Math.floor(FERIDINHA_INDEX / COLUMNS) + TARGET_SIZE / 2,
})

const DemoAppGrid = ({ width, isPicked }: { width: number; isPicked: boolean }) => {
    const cell = { width: (width - PADDING * 2) / COLUMNS, alignItems: "center" } as const
    const feridinha = useMotion({ scale: isPicked ? 0.86 : 1 }, PRESS)
    return (
        <>
            <StyledText
                role="hidden"
                text={messages.allApps}
                color={colors.listText}
                weight={700}
                fontSize={18}
                lineHeight={28}
                maxScale={1}
                layout={{ position: "absolute", top: 28, left: 20 }}
            />
            <View
                layout={{
                    position: "absolute",
                    top: GRID_TOP,
                    right: 0,
                    left: PADDING,
                    flexDirection: "row",
                    flexWrap: "wrap",
                    rowGap: ROW_GAP,
                }}
            >
                {APPS.map((app, i) =>
                    app ? (
                        <View key={i} layout={cell}>
                            <ShareTarget>
                                <Icon image={app} size={ICON_SIZE} color={colors.listGlyph} />
                            </ShareTarget>
                        </View>
                    ) : (
                        <View key={i} ref={feridinha} layout={cell}>
                            <ShareTarget background={colors.base} label={Device.appName}>
                                <Logo size={36} />
                            </ShareTarget>
                        </View>
                    ),
                )}
            </View>
        </>
    )
}

export default DemoAppGrid
