import { NETWORKS } from "@/components/landing/FeaturesBox/ExtensionDemo/networks"
import { Dock } from "@/components/landing/FeaturesBox/ExtensionDemo/styles"
import { useTranslations } from "next-intl"
import type { Ref } from "react"

type InstallDockProps = { ref: Ref<HTMLDivElement>; storeUrl?: string; activeId: string }

const InstallDock = ({ ref, storeUrl, activeId }: InstallDockProps) => {
    const t = useTranslations("ExtensionDemo")

    return (
        <Dock ref={ref}>
            <div className="logos" aria-hidden="true">
                {NETWORKS.map(({ id, Logo }) => (
                    <span key={id} data-active={id === activeId}>
                        <Logo />
                    </span>
                ))}
            </div>
            {storeUrl && (
                <a href={storeUrl} target="_blank" rel="noreferrer">
                    {t("install")}
                </a>
            )}
        </Dock>
    )
}

export default InstallDock
