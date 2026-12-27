import { Button } from "@/components/Button"
import AccessBadge from "@/components/landing/UploadBox/LargeLimitModal/AccessBadge"
import { Container } from "@/components/landing/UploadBox/LargeLimitModal/styles"
import { useModalStore } from "@/hooks/useModalStore"
import { useTranslations } from "next-intl"
import { useEffect, useRef } from "react"
import { LuHourglass } from "react-icons/lu"

export default function LargeLimitModal() {
    const t = useTranslations("LargeLimit")
    const setPage = useModalStore((state) => state.setPage)
    const dialogRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        const opener = document.activeElement
        dialogRef.current?.focus()
        const handleKeyDown = (event: KeyboardEvent) => event.key === "Escape" && setPage(null)
        window.addEventListener("keydown", handleKeyDown)
        return () => {
            window.removeEventListener("keydown", handleKeyDown)
            if (opener instanceof HTMLElement) opener.focus({ preventScroll: true })
        }
    }, [setPage])

    return (
        <Container
            ref={dialogRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby="large-limit-title"
            onClick={(event) => event.stopPropagation()}
        >
            <AccessBadge />
            <div className="content">
                <h2 id="large-limit-title">{t("title")}</h2>
                <p>{t.rich("description", { b: (chunks) => <b>{chunks}</b> })}</p>
                <ul className="limits">
                    <li>
                        <strong>50GB</strong>
                        {t("total")}
                    </li>
                    <li>
                        <LuHourglass aria-hidden />
                        {t("retention")}
                    </li>
                </ul>
                <Button variant="gold" onClick={() => setPage(null)}>
                    {t("confirm")}
                </Button>
            </div>
        </Container>
    )
}
