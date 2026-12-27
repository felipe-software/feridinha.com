import type { Image, ImageLoader } from "nitro-ui-renderer/hybrids"
import { useLayoutEffect, useState } from "react"

const images = new Map<ImageLoader, Image>()

const loadOnce = async (loader: ImageLoader) => {
    const image = images.get(loader) ?? (await loader.loadImage())
    images.set(loader, image)
    return image
}

export const preloadImages = (loaders: ImageLoader[]) => loaders.forEach(loadOnce)

export const useLoadedImage = (loader: ImageLoader) => {
    const [loaded, setLoaded] = useState(() => ({ loader, image: images.get(loader) }))
    const isLoaded = loaded.loader === loader && !!loaded.image

    useLayoutEffect(() => {
        if (isLoaded) return
        let isCurrent = true
        loadOnce(loader).then((image) => {
            if (isCurrent) setLoaded({ loader, image })
        })
        return () => {
            isCurrent = false
        }
    }, [isLoaded, loader])

    return isLoaded && loaded.image ? loaded.image : (images.get(loader) ?? loader)
}
