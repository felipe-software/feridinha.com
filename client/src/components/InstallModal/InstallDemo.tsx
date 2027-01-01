import { Demo, DemoShowcase } from "@/components/InstallModal/styles"
import DemoPointer from "@/components/landing/FeaturesBox/ExtensionDemo/DemoPointer"
import DemoScreens from "@/components/landing/FeaturesBox/ExtensionDemo/DemoScreens"
import { Frame, Stage } from "@/components/landing/FeaturesBox/ExtensionDemo/styles"
import useExtensionDemo from "@/hooks/useExtensionDemo"

const InstallDemo = () => {
    const { isPlaying, network, status, cursor } = useExtensionDemo()

    return (
        <Demo aria-hidden="true">
            <DemoShowcase data-open="true" data-network={network.id}>
                <Stage>
                    <Frame>
                        <DemoScreens network={network} isPlaying={isPlaying} />
                    </Frame>
                    <DemoPointer status={status} cursor={cursor} />
                </Stage>
            </DemoShowcase>
        </Demo>
    )
}

export default InstallDemo
