import ImportIcon from "@/components/ExtensionModal/ImportIcon"
import { Copied, Cursor, ImportButton, ImportSpot } from "@/components/landing/FeaturesBox/ExtensionDemo/styles"
import type useExtensionDemo from "@/hooks/useExtensionDemo"
import { useTranslations } from "next-intl"
import { FaArrowPointer, FaHandPointer } from "react-icons/fa6"

type DemoPointerProps = Pick<ReturnType<typeof useExtensionDemo>, "status" | "cursor">

const DemoPointer = ({ status, cursor }: DemoPointerProps) => {
    const t = useTranslations("Extension")
    const isPressing = status === "loading"

    return (
        <>
            <ImportSpot aria-hidden="true">
                <ImportButton data-pressing={isPressing}>
                    <ImportIcon state={status} />
                </ImportButton>
                <Copied data-shown={status === "done"}>{t("linkCopied")}</Copied>
            </ImportSpot>
            <Cursor data-state={cursor} data-pressing={isPressing} aria-hidden="true">
                <FaArrowPointer className="arrow" />
                <FaHandPointer className="hand" />
            </Cursor>
        </>
    )
}

export default DemoPointer
