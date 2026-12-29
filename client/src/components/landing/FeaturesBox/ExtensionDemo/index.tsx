import ImportIcon from "@/components/ExtensionModal/ImportIcon"
import DemoClip from "@/components/landing/FeaturesBox/ExtensionDemo/DemoClip"
import InstallDock from "@/components/landing/FeaturesBox/ExtensionDemo/InstallDock"
import NetworkPost from "@/components/landing/FeaturesBox/ExtensionDemo/NetworkPost"
import { NETWORKS } from "@/components/landing/FeaturesBox/ExtensionDemo/networks"
import StoreLinks from "@/components/landing/FeaturesBox/ExtensionDemo/StoreLinks"
import {
    Copied,
    Cursor,
    Frame,
    ImportButton,
    ImportSpot,
    Photo,
    Showcase,
    Slogan,
    Stage,
} from "@/components/landing/FeaturesBox/ExtensionDemo/styles"
import useExtensionConnection from "@/hooks/useExtensionConnection"
import useExtensionDemo from "@/hooks/useExtensionDemo"
import useIsHomeTutorialEnabled from "@/hooks/useIsHomeTutorialEnabled"
import useLetterPosition from "@/hooks/useLetterPosition"
import useSite from "@/hooks/useSite"
import { getBrowserStoreUrl, PUBLISHED_STORES } from "@/lib/extensionStore"
import { useTranslations } from "next-intl"
import { FaArrowPointer, FaHandPointer } from "react-icons/fa6"
import { useInView } from "react-intersection-observer"

const ExtensionDemo = () => {
    const t = useTranslations()
    const { assetsUrl } = useSite()
    const isEnabled = useIsHomeTutorialEnabled()
    const { status: connection } = useExtensionConnection()
    const isMissing = connection === "missing"
    const isAvailable = isEnabled && isMissing && PUBLISHED_STORES.length > 0
    const storeUrl = isAvailable ? getBrowserStoreUrl() : undefined
    const { textRef, letterRef, position } = useLetterPosition()
    const { ref: dockRef, inView: isInView } = useInView({ threshold: 0.25 })
    const { isOpen, isPlaying, network, status, cursor } = useExtensionDemo({ isAvailable, isInView })

    return (
        <>
            <Showcase
                $letter={position}
                data-tutorial={isEnabled}
                data-open={isOpen}
                data-network={network.id}
            >
                <Slogan ref={textRef} className="main-text no-select">
                    {t.rich("Landing.heroTitle", {
                        f: (chunks) => <span ref={letterRef}>{chunks}</span>,
                    })}
                </Slogan>
                <Stage>
                    <Frame aria-hidden="true">
                        {isAvailable && (
                            <>
                                <Photo>
                                    {NETWORKS.map(({ id, clip, poster }) => (
                                        <DemoClip
                                            src={`${assetsUrl}/${clip}`}
                                            poster={`${assetsUrl}/${poster}`}
                                            isActive={id === network.id}
                                            isPlaying={isPlaying}
                                            key={id}
                                        />
                                    ))}
                                </Photo>
                                {NETWORKS.map((item) => (
                                    <NetworkPost network={item} isActive={item === network} key={item.id} />
                                ))}
                            </>
                        )}
                    </Frame>
                    {isAvailable && (
                        <>
                            <ImportSpot aria-hidden="true">
                                <ImportButton data-pressing={status === "loading"}>
                                    <ImportIcon state={status} />
                                </ImportButton>
                                <Copied data-shown={status === "done"}>{t("Extension.linkCopied")}</Copied>
                            </ImportSpot>
                            <Cursor data-state={cursor} data-pressing={status === "loading"} aria-hidden="true">
                                <FaArrowPointer className="arrow" />
                                <FaHandPointer className="hand" />
                            </Cursor>
                            <InstallDock ref={dockRef} storeUrl={storeUrl} activeId={network.id} />
                        </>
                    )}
                </Stage>
            </Showcase>
            {isAvailable && !storeUrl && <StoreLinks />}
        </>
    )
}

export default ExtensionDemo
