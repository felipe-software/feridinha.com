import DemoClip from "@/components/landing/FeaturesBox/ExtensionDemo/DemoClip"
import NetworkPost from "@/components/landing/FeaturesBox/ExtensionDemo/NetworkPost"
import { type Network, NETWORKS } from "@/components/landing/FeaturesBox/ExtensionDemo/networks"
import { Photo } from "@/components/landing/FeaturesBox/ExtensionDemo/styles"
import useSite from "@/hooks/useSite"

const DemoScreens = ({ network, isPlaying }: { network: Network; isPlaying: boolean }) => {
    const { assetsUrl } = useSite()

    return (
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
    )
}

export default DemoScreens
