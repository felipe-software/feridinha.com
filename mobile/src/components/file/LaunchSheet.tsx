import ImportSheet from "@/components/file/ImportSheet"
import SharedFileSheet from "@/components/file/SharedFileSheet"

type Props = { sharedText?: string; sharedFile?: string }

const LaunchSheet = ({ sharedText, sharedFile }: Props) =>
    sharedFile ? <SharedFileSheet uri={sharedFile} /> : <ImportSheet sharedText={sharedText} />

export default LaunchSheet
