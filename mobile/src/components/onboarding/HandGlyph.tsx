import { Image } from "nitro-ui-renderer"
import handIcon from "@/icons/hand.svg"

const VIEW_SIZE = 512
const OUTLINE_ROOM = 17

const HandGlyph = ({ size }: { size: number }) => {
    const room = (OUTLINE_ROOM * size) / VIEW_SIZE
    const fullSize = size + room * 2
    return <Image image={handIcon} layout={{ width: fullSize, height: fullSize, margin: -room }} />
}

export default HandGlyph
