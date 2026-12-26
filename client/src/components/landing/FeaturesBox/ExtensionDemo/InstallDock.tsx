import { NETWORKS } from "@/components/landing/FeaturesBox/ExtensionDemo/networks"
import { Dock } from "@/components/landing/FeaturesBox/ExtensionDemo/styles"
import { PUBLISHED_STORES } from "@/lib/extensionStore"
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
                <div className="install">
                    <a href={storeUrl} target="_blank" rel="noreferrer">
                        {t("install")}
                    </a>
                    <div className="stores">
                        {PUBLISHED_STORES.map(({ browser, url, Icon }) => {
                            const label = t("installOn", { browser })
                            return (
                                <a
                                    href={url}
                                    target="_blank"
                                    rel="noreferrer"
                                    title={label}
                                    aria-label={label}
                                    key={browser}
                                >
                                    <Icon aria-hidden="true" />
                                </a>
                            )
                        })}
                    </div>
                </div>
            )}
        </Dock>
    )
}

export default InstallDock
