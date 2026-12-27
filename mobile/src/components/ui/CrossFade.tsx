import { useState, type ReactNode } from "react"
import FadeLayer from "@/components/ui/FadeLayer"

type Layer = { name: string; children: ReactNode }

type Props = Layer & { duration: number }

const CrossFade = ({ name, children, duration }: Props) => {
    const [current, setCurrent] = useState<Layer>({ name, children })
    const [leaving, setLeaving] = useState<Layer[]>([])

    if (current.name !== name) setLeaving([...leaving.filter((layer) => layer.name !== name), current])
    if (current.name !== name || current.children !== children) setCurrent({ name, children })

    const forget = (left: string) => setLeaving((layers) => layers.filter((layer) => layer.name !== left))

    return [...leaving, { name, children }].map((layer) => (
        <FadeLayer
            key={layer.name}
            isLeaving={layer.name !== name}
            duration={duration}
            onLeft={() => forget(layer.name)}
        >
            {layer.children}
        </FadeLayer>
    ))
}

export default CrossFade
