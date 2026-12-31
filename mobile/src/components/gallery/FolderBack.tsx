import { View } from "nitro-ui-renderer"

const FolderBack = ({ color }: { color: string }) => (
    <>
        <View
            layout={{ position: "absolute", top: 10, left: 0, width: 56, height: 20 }}
            style={{ background: color, cornerRadius: 8, maskedCorners: ["topLeft", "topRight"] }}
        />
        <View
            layout={{ position: "absolute", top: 18, right: 0, bottom: 0, left: 0 }}
            style={{ background: color, cornerRadius: 12 }}
        />
    </>
)

export default FolderBack
