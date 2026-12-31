import HighlightBadges from "@/components/DailyHighlight/HighlightBadges"
import { Art, ModalContainer, PrimaryButton, Steps } from "@/components/DailyHighlight/styles"
import { NETWORKS } from "@/components/landing/FeaturesBox/ExtensionDemo/networks"
import { useModalStore } from "@/hooks/useModalStore"
import useSite from "@/hooks/useSite"
import { useTranslations } from "next-intl"
import { FaHandPointer } from "react-icons/fa6"
import { LuStar, LuX } from "react-icons/lu"
import { useEventListener } from "usehooks-ts"

const [TURTLE, DUCK, WALKING_DUCK, CONCERT] = NETWORKS.map(({ poster }) => poster)

const HighlightModal = () => {
    const t = useTranslations("DailyHighlight")
    const { assetsUrl } = useSite()
    const setModalPage = useModalStore((state) => state.setPage)
    const close = () => setModalPage(null)

    useEventListener("keydown", (event) => {
        if (event.key === "Escape") close()
    })

    const openFilePicker = () => {
        const input = document.getElementById("file")
        close()
        input?.parentElement?.scrollIntoView({ block: "center" })
        input?.click()
    }

    return (
        <ModalContainer
            role="dialog"
            aria-modal="true"
            aria-labelledby="highlight-title"
            onClick={(event) => event.stopPropagation()}
        >
            <button className="close" type="button" aria-label={t("close")} onClick={close}>
                <LuX />
            </button>
            <h1 id="highlight-title">{t("howItWorks")}</h1>
            <Steps>
                <li>
                    <Art className="upload" aria-hidden="true">
                        <img src={`${assetsUrl}/${WALKING_DUCK}`} alt="" />
                    </Art>
                    <div>
                        <h2>{t("uploadStep")}</h2>
                        <p>{t("uploadStepText")}</p>
                    </div>
                </li>
                <li>
                    <Art aria-hidden="true">
                        <span className="star">
                            <LuStar />
                        </span>
                    </Art>
                    <div>
                        <h2>{t("sendStep")}</h2>
                        <p>{t("sendStepText")}</p>
                    </div>
                </li>
                <li>
                    <Art className="picks" aria-hidden="true">
                        {[CONCERT, DUCK, TURTLE].map((poster) => (
                            <img src={`${assetsUrl}/${poster}`} alt="" key={poster} />
                        ))}
                        <FaHandPointer />
                    </Art>
                    <div>
                        <h2>{t("pickStep")}</h2>
                        <p>{t("manualSelection")}</p>
                    </div>
                </li>
                <li>
                    <Art aria-hidden="true">
                        <HighlightBadges />
                    </Art>
                    <div>
                        <h2>{t("badgesStep")}</h2>
                        <p>{t("badgesStepText")}</p>
                    </div>
                </li>
            </Steps>
            <PrimaryButton variant="grey" type="button" onClick={openFilePicker} autoFocus>
                {t("upload")}
            </PrimaryButton>
        </ModalContainer>
    )
}

export default HighlightModal
