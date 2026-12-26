import { Post } from "@/components/ExtensionModal/styles"
import type { ReactNode } from "react"
import { FiBookmark, FiHeart, FiMessageCircle, FiRepeat, FiShare } from "react-icons/fi"

const SamplePost = ({ importButton }: { importButton: ReactNode }) => (
    <Post>
        <img src="/extension/ducklings.webp" alt="" />
        <div className="actions">
            <span aria-hidden="true">
                <FiMessageCircle /> 23
            </span>
            <span aria-hidden="true">
                <FiRepeat /> 148
            </span>
            <span aria-hidden="true">
                <FiHeart /> 912
            </span>
            <div className="end">
                {importButton}
                <FiBookmark aria-hidden="true" />
                <FiShare aria-hidden="true" />
            </div>
        </div>
    </Post>
)

export default SamplePost
