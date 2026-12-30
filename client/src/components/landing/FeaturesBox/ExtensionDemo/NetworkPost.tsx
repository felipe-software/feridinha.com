import type { Network } from "@/components/landing/FeaturesBox/ExtensionDemo/networks"
import PostActions from "@/components/landing/FeaturesBox/ExtensionDemo/PostActions"
import { Post } from "@/components/landing/FeaturesBox/ExtensionDemo/styles"
import useSite from "@/hooks/useSite"
import { useTranslations } from "next-intl"

const NetworkPost = ({ network, isActive }: { network: Network; isActive: boolean }) => {
    const t = useTranslations(`ExtensionDemo.${network.id}`)
    const { assetsUrl } = useSite()
    const { id, Logo, poster, actions, endActions } = network

    return (
        <Post data-network={id} data-active={isActive}>
            <header>
                <img src={`${assetsUrl}/${poster}`} alt="" />
                <span className="author">
                    <b>{t("author")}</b>
                    {t.has("handle") && <span className="handle">{t("handle")}</span>}
                </span>
                <Logo className="logo" />
            </header>
            {t.has("caption") && <p className="caption">{t("caption")}</p>}
            <footer>
                <PostActions actions={actions} />
                {endActions && <PostActions actions={endActions} />}
            </footer>
        </Post>
    )
}

export default NetworkPost
