import DeleteAccountForm from "@/components/account/DeleteAccountForm"
import ContentSheet from "@/components/sheet/ContentSheet"

const DeleteAccountSheet = ({ onClosed }: { onClosed: () => void }) => (
    <ContentSheet onClosed={onClosed}>{(close) => <DeleteAccountForm onCancel={close} />}</ContentSheet>
)

export default DeleteAccountSheet
