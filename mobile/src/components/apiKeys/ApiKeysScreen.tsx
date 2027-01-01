import { Loader } from "app-controls"
import { Device } from "app-device"
import { ScrollView, ScrollViewContent, useSafeAreaInsets, View } from "nitro-ui-renderer"
import { useState } from "react"
import { getErrorText } from "@/api/VisibleError"
import { MAX_KEY_NAME, useApiKeys, type ApiKey } from "@/apiKeys/useApiKeys"
import MenuCard from "@/components/account/MenuCard"
import MenuItem from "@/components/account/MenuItem"
import ApiKeySheet from "@/components/apiKeys/ApiKeySheet"
import DankChatScreen from "@/components/apiKeys/DankChatScreen"
import KeysMessage from "@/components/apiKeys/KeysMessage"
import ConfirmSheet from "@/components/sheet/ConfirmSheet"
import TextSheet from "@/components/sheet/TextSheet"
import ActionButton from "@/components/ui/ActionButton"
import CrossFade from "@/components/ui/CrossFade"
import GlyphButton from "@/components/ui/GlyphButton"
import ScreenHeader from "@/components/ui/ScreenHeader"
import { messages } from "@/i18n"
import { formatDate } from "@/i18n/formatDate"
import addIcon from "@/icons/solar/add-linear.svg"
import keyIcon from "@/icons/solar/key-minimalistic-linear.svg"
import helpIcon from "@/icons/solar/question-circle-linear.svg"
import refreshIcon from "@/icons/solar/restart-linear.svg"
import trashIcon from "@/icons/solar/trash-bin-minimalistic-linear.svg"
import { useBack } from "@/launch/useBack"
import { colors } from "@/theme/colors"
import { PAGE_FADE } from "@/theme/motion"

const LOADER_SIZE = 32

const ApiKeysScreen = ({ onClose }: { onClose: () => void }) => {
    const { top, bottom } = useSafeAreaInsets()
    const { keys, hasError, load, create, remove } = useApiKeys()
    const [isCreating, setIsCreating] = useState(false)
    const [isReadingGuide, setIsReadingGuide] = useState(false)
    const [openedKey, setOpenedKey] = useState<ApiKey>()
    const [deletingKey, setDeletingKey] = useState<ApiKey>()

    useBack(onClose)

    const startCreating = () => setIsCreating(true)
    const openGuide = () => setIsReadingGuide(true)

    const askToDelete = (key: ApiKey) => {
        setOpenedKey(undefined)
        setDeletingKey(key)
    }

    const deleteKey = async (id: string) => {
        try {
            await remove(id)
        } catch (error) {
            Device.showToast(getErrorText(error))
        }
    }

    const renderContent = () => {
        if (!keys && hasError) {
            return (
                <KeysMessage title={messages.keysError}>
                    <ActionButton icon={refreshIcon} label={messages.retry} onPress={load} />
                </KeysMessage>
            )
        }
        if (!keys) {
            return (
                <View layout={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
                    <Loader color={colors.foreground} layout={{ width: LOADER_SIZE, height: LOADER_SIZE }} />
                </View>
            )
        }
        if (!keys.length) {
            return (
                <KeysMessage title={messages.noKeys} text={messages.noKeysText}>
                    <ActionButton isPrimary icon={addIcon} label={messages.createKey} onPress={startCreating} />
                    <ActionButton icon={helpIcon} label={messages.useInDankChat} onPress={openGuide} />
                </KeysMessage>
            )
        }
        return (
            <ScrollView showsVerticalScrollIndicator={false} layout={{ flex: 1 }}>
                <ScrollViewContent
                    layout={{ gap: 16, paddingTop: 8, paddingHorizontal: 16, paddingBottom: bottom + 16 }}
                >
                    <MenuCard>
                        {keys.map((key) => (
                            <MenuItem
                                key={key.id}
                                icon={keyIcon}
                                label={key.name}
                                detail={messages.createdOn(formatDate(key.createdAt))}
                                onPress={() => setOpenedKey(key)}
                            />
                        ))}
                    </MenuCard>
                    <MenuCard>
                        <MenuItem icon={helpIcon} label={messages.useInDankChat} onPress={openGuide} />
                    </MenuCard>
                </ScrollViewContent>
            </ScrollView>
        )
    }

    return (
        <>
            <View layout={{ flex: 1, paddingTop: top }} style={{ background: colors.baseDark }}>
                <ScreenHeader title={messages.apiKeys} onBack={onClose}>
                    {!!keys?.length && (
                        <GlyphButton icon={addIcon} label={messages.createKey} onPress={startCreating} />
                    )}
                </ScreenHeader>
                {renderContent()}
            </View>
            {isCreating && (
                <TextSheet
                    title={messages.newKey}
                    placeholder={messages.keyName}
                    defaultValue=""
                    maxLength={MAX_KEY_NAME}
                    saveLabel={messages.createKey}
                    onSave={async (name) => {
                        await create(name)
                    }}
                    onClosed={() => setIsCreating(false)}
                />
            )}
            {openedKey && (
                <ApiKeySheet
                    apiKey={openedKey}
                    onDelete={() => askToDelete(openedKey)}
                    onClosed={() => setOpenedKey(undefined)}
                />
            )}
            {deletingKey && (
                <ConfirmSheet
                    title={messages.deleteKeyTitle}
                    text={messages.deleteKeyWarning}
                    icon={trashIcon}
                    label={messages.deleteKey}
                    onConfirm={() => deleteKey(deletingKey.id)}
                    onClosed={() => setDeletingKey(undefined)}
                />
            )}
            <CrossFade name={isReadingGuide ? "guide" : "keys"} duration={PAGE_FADE}>
                {isReadingGuide && (
                    <DankChatScreen keys={keys ?? []} onCreateKey={create} onClose={() => setIsReadingGuide(false)} />
                )}
            </CrossFade>
        </>
    )
}

export default ApiKeysScreen
