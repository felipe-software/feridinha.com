import { Button } from "@/components/Button"
import { Container, FileRow } from "@/components/landing/UploadBox/LargeStorageModal/styles"
import { useModalStore } from "@/hooks/useModalStore"
import useUserDataStore from "@/hooks/useUserDataStore"
import apiService, { type LargeStorage } from "@/services/api"
import { cdnUrl } from "@/utils"
import { useFormatter, useTranslations } from "next-intl"
import { useEffect, useRef, useState } from "react"
import { LuTrash2 } from "react-icons/lu"
import { toast } from "react-toastify"

const MEGABYTE = 1024 ** 2
const GIGABYTE = 1024 ** 3

interface LargeStorageModalProps {
    storage: LargeStorage
    requiredBytes: number
    onContinue: () => void
}

export const LargeStorageModal = ({ storage, requiredBytes, onContinue }: LargeStorageModalProps) => {
    const t = useTranslations("UploadBox")
    const tCommon = useTranslations("Common")
    const format = useFormatter()
    const setPage = useModalStore((state) => state.setPage)
    const updateUpload = useUserDataStore((state) => state.updateUpload)
    const dialogRef = useRef<HTMLDivElement>(null)
    const [files, setFiles] = useState(storage.files)
    const [used, setUsed] = useState(storage.used)
    const [deletingName, setDeletingName] = useState<string | null>(null)

    const formatSize = (bytes: number) =>
        bytes >= GIGABYTE
            ? format.number(bytes / GIGABYTE, { style: "unit", unit: "gigabyte", maximumFractionDigits: 1 })
            : format.number(Math.ceil(bytes / MEGABYTE), { style: "unit", unit: "megabyte" })

    const missingBytes = used + requiredBytes - storage.limit
    const hasRoom = missingBytes <= 0

    useEffect(() => {
        dialogRef.current?.focus()
        const handleKeyDown = (event: KeyboardEvent) => event.key === "Escape" && setPage(null)
        window.addEventListener("keydown", handleKeyDown)
        return () => window.removeEventListener("keydown", handleKeyDown)
    }, [setPage])

    const handleDelete = async (file: LargeStorage["files"][number]) => {
        setDeletingName(file.name)
        const response = await apiService
            .deleteUpload(file.deleteCode)
            .catch(() => ({ success: false as const, error: t("deleteNetworkError") }))
        setDeletingName(null)

        if (!response.success) {
            toast.error(response.error)
            return
        }
        if (response.data) updateUpload(response.data)
        setFiles((current) => current.filter(({ name }) => name !== file.name))
        setUsed((current) => current - file.size)
    }

    const handleContinue = () => {
        setPage(null)
        onContinue()
    }

    return (
        <Container
            ref={dialogRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby="large-storage-title"
            onClick={(event) => event.stopPropagation()}
        >
            <div className="heading">
                <h2 id="large-storage-title">{t(hasRoom ? "largeStorageReadyTitle" : "largeStorageFullTitle")}</h2>
                <p aria-live="polite">
                    {t(hasRoom ? "largeStorageReady" : "largeStorageMissing", {
                        used: formatSize(used),
                        limit: formatSize(storage.limit),
                        missing: formatSize(missingBytes),
                    })}
                </p>
            </div>
            <ul className="files">
                {files.map((file) => (
                    <FileRow key={file.name}>
                        <a href={`${cdnUrl}/${file.name}`} target="_blank">
                            {file.name}
                        </a>
                        <span>{format.dateTime(new Date(file.createdAt), { dateStyle: "short" })}</span>
                        <span>{formatSize(file.size)}</span>
                        <Button
                            variant="red"
                            size="slim"
                            icon={<LuTrash2 />}
                            aria-label={`${t("deleteFile")} ${file.name}`}
                            isLoading={deletingName === file.name}
                            disabled={deletingName !== null}
                            onClick={() => handleDelete(file)}
                        />
                    </FileRow>
                ))}
                {files.length === 0 && <li>{t("largeStorageEmpty")}</li>}
            </ul>
            <div className="actions">
                <Button variant="deselect" onClick={() => setPage(null)}>
                    {tCommon("cancel")}
                </Button>
                <Button variant="purple" disabled={!hasRoom || deletingName !== null} onClick={handleContinue}>
                    {t("largeStorageContinue")}
                </Button>
            </div>
        </Container>
    )
}
