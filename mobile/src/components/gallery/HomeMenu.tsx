import AddIcon from "@expo/material-symbols/add_circle.xml"
import HelpIcon from "@expo/material-symbols/help.xml"
import KeepIcon from "@expo/material-symbols/keep.xml"
import MoreIcon from "@expo/material-symbols/more_vert.xml"
import { DropdownMenu, DropdownMenuItem, Host, Icon, IconButton, Text } from "@expo/ui/jetpack-compose"
import { useState } from "react"
import { Share } from "react-native"
import { messages } from "@/i18n"
import shareSheet from "@/native/shareSheet"
import { goToStep } from "@/onboarding/step"
import { colors, materialTheme } from "@/theme"

const ITEMS = [
    { icon: KeepIcon, label: messages.pin, onClick: () => Share.share({ message: messages.pinHint }) },
    ...(shareSheet.canAddTile ? [{ icon: AddIcon, label: messages.addTile, onClick: shareSheet.addTile }] : []),
    { icon: HelpIcon, label: messages.howToUse, onClick: () => goToStep("button") },
]

const HomeMenu = () => {
    const [isOpen, setIsOpen] = useState(false)

    const pick = (action: () => unknown) => {
        setIsOpen(false)
        action()
    }

    return (
        <Host matchContents {...materialTheme}>
            <DropdownMenu
                expanded={isOpen}
                onDismissRequest={() => setIsOpen(false)}
                color={colors.surface}
                cornerRadius={18}
            >
                <DropdownMenu.Trigger>
                    <IconButton onClick={() => setIsOpen(true)}>
                        <Icon source={MoreIcon} size={24} contentDescription={messages.more} />
                    </IconButton>
                </DropdownMenu.Trigger>
                <DropdownMenu.Items>
                    {ITEMS.map(({ icon, label, onClick }) => (
                        <DropdownMenuItem
                            key={label}
                            elementColors={{ textColor: colors.foreground, leadingIconColor: colors.foreground }}
                            onClick={() => pick(onClick)}
                        >
                            <DropdownMenuItem.LeadingIcon>
                                <Icon source={icon} size={22} />
                            </DropdownMenuItem.LeadingIcon>
                            <DropdownMenuItem.Text>
                                <Text>{label}</Text>
                            </DropdownMenuItem.Text>
                        </DropdownMenuItem>
                    ))}
                </DropdownMenu.Items>
            </DropdownMenu>
        </Host>
    )
}

export default HomeMenu
