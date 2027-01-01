import { StyledText } from "app-controls"
import { Device } from "app-device"
import { useSafeAreaInsets, View } from "nitro-ui-renderer"
import { useState } from "react"
import ConfirmSheet from "@/components/sheet/ConfirmSheet"
import { DOCK_SHADOW, EDGE_SPACE, getEdgeSpace, MAX_WIDTH, TRACK_HEIGHT } from "@/components/tabs/TabDock"
import GlyphButton from "@/components/ui/GlyphButton"
import { MAX_ALBUM_FILES } from "@/config"
import { deleteUpload } from "@/history/deleteUpload"
import { createAlbum } from "@/history/editAlbum"
import { clearSelection, toggleSelected, useSelection } from "@/history/selection"
import type { Upload } from "@/history/types"
import { messages } from "@/i18n"
import addFolderIcon from "@/icons/solar/add-folder-linear.svg"
import closeIcon from "@/icons/solar/close-linear.svg"
import trashIcon from "@/icons/solar/trash-bin-minimalistic-linear.svg"
import { useBack } from "@/launch/useBack"
import { colors } from "@/theme/colors"

type Props = { uploads: Upload[]; onCreateAlbum: (id: string) => void }

const SelectionBar = ({ uploads, onCreateAlbum }: Props) => {
    const { bottom } = useSafeAreaInsets()
    const selection = useSelection()
    const [sheet, setSheet] = useState<"move" | "delete">()
    const [running, setRunning] = useState<"album" | "delete">()
    const selected = uploads.filter(({ name }) => selection.has(name))

    const leave = () => {
        if (!running) clearSelection()
    }

    useBack(leave)

    const saveAlbum = async () => {
        setRunning("album")
        try {
            onCreateAlbum(await createAlbum(selected.map(({ name }) => name)))
        } catch {
            Device.showToast(messages.actionError)
        } finally {
            setRunning(undefined)
        }
    }

    const startAlbum = () => {
        if (selected.length > MAX_ALBUM_FILES) return Device.showToast(messages.albumLimit)
        if (selected.some(({ albumId }) => albumId)) return setSheet("move")
        saveAlbum()
    }

    const deleteSelected = async () => {
        setRunning("delete")
        let hasFailed = false
        for (const upload of selected) {
            try {
                await deleteUpload(upload)
                toggleSelected(upload.name)
            } catch {
                hasFailed = true
            }
        }
        if (hasFailed) Device.showToast(messages.deleteError)
        setRunning(undefined)
    }

    return (
        <>
            <View layout={{ position: "absolute", right: EDGE_SPACE, bottom: getEdgeSpace(bottom), left: EDGE_SPACE }}>
                <View
                    layout={{
                        width: "100%",
                        maxWidth: MAX_WIDTH,
                        height: TRACK_HEIGHT,
                        flexDirection: "row",
                        alignItems: "center",
                        alignSelf: "center",
                        gap: 4,
                        paddingHorizontal: 8,
                    }}
                    style={{ background: colors.surface, cornerRadius: TRACK_HEIGHT / 2, boxShadow: DOCK_SHADOW }}
                >
                    <GlyphButton icon={closeIcon} label={messages.cancel} onPress={leave} />
                    <StyledText
                        isLive
                        text={messages.selected(selected.length)}
                        fontSize={16}
                        maxScale={1.3}
                        lines={1}
                        layout={{ flex: 1 }}
                    />
                    <GlyphButton
                        icon={addFolderIcon}
                        label={messages.newAlbum}
                        isDisabled={!!running}
                        isLoading={running === "album"}
                        onPress={startAlbum}
                    />
                    <GlyphButton
                        icon={trashIcon}
                        label={messages.delete}
                        isDisabled={!!running}
                        isLoading={running === "delete"}
                        onPress={() => setSheet("delete")}
                    />
                </View>
            </View>
            {sheet === "move" && (
                <ConfirmSheet
                    title={messages.moveTitle}
                    text={messages.moveWarning}
                    icon={addFolderIcon}
                    label={messages.newAlbum}
                    onConfirm={saveAlbum}
                    onClosed={() => setSheet(undefined)}
                />
            )}
            {sheet === "delete" && (
                <ConfirmSheet
                    title={messages.deleteSelectedTitle(selected.length)}
                    icon={trashIcon}
                    label={messages.delete}
                    onConfirm={deleteSelected}
                    onClosed={() => setSheet(undefined)}
                />
            )}
        </>
    )
}

export default SelectionBar
