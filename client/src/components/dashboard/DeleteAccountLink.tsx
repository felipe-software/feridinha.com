import { Link } from "@/i18n/navigation"
import { DELETE_ACCOUNT_PATH } from "@/lib/links"
import { useTranslations } from "next-intl"
import { LuTrash2 } from "react-icons/lu"
import styled from "styled-components"

const Container = styled(Link)`
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin-inline: auto;
    width: fit-content;
    border-radius: var(--border-radius-ss);
    color: var(--dracula-red);
    font-size: 0.9rem;
    text-decoration: none;

    &:hover {
        text-decoration: underline;
    }

    &:focus-visible {
        outline: 0.15rem solid var(--foreground);
        outline-offset: 0.2rem;
    }
`

const DeleteAccountLink = () => {
    const t = useTranslations("DeleteAccount")

    return (
        <Container href={DELETE_ACCOUNT_PATH}>
            <LuTrash2 size={16} aria-hidden="true" />
            {t("link")}
        </Container>
    )
}

export default DeleteAccountLink
