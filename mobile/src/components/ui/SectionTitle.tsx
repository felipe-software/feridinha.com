import { StyledText } from "app-controls"

const SectionTitle = ({ title }: { title: string }) => (
    <StyledText role="header" text={title} weight={800} fontSize={22} lineHeight={28} tracking={-0.5} maxScale={1.3} />
)

export default SectionTitle
