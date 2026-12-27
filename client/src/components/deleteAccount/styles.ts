import { ModalBase } from "@/components/ViewFileModal"
import { BaseBox } from "@/components/dashboard/styles"
import { BasePageContainer } from "@/components/PageTransition"
import styled from "styled-components"

export const PageContainer = styled(BasePageContainer)`
    display: flex;
    flex-direction: column;
    height: unset;
    padding: 1rem;
`

export const Box = styled(BaseBox)`
    width: 100%;
    max-width: 40rem;
    margin: auto;
    padding: 2rem;

    display: flex;
    flex-direction: column;
    gap: 1.5rem;

    color: var(--foreground);
    background-color: var(--base-dark);
    border-radius: var(--border-radius-l);

    header {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
    }

    .groups {
        display: flex;
        flex-wrap: wrap;
        gap: 1rem;
    }

    a {
        color: var(--dracula-cyan);
    }

    button {
        justify-content: center;
    }

    button:focus-visible {
        outline: 0.15rem solid var(--foreground);
        outline-offset: 0.2rem;
    }

    .description,
    .hint {
        opacity: 0.75;
    }

    .hint {
        font-size: 0.9rem;
    }

    .action {
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
    }
`

export const Group = styled.section<{ $accent: string }>`
    flex: 1 1 15rem;
    display: flex;
    flex-direction: column;
    gap: 1rem;
    padding: 1.25rem;
    background-color: var(--base);
    border-radius: var(--border-radius-m);

    h2,
    li {
        display: flex;
        align-items: center;
    }

    h2 {
        gap: 0.5rem;
        color: ${({ $accent }) => $accent};
        font-size: 1.1rem;
    }

    ul {
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
        list-style: none;
    }

    li {
        gap: 0.75rem;
    }

    svg {
        flex-shrink: 0;
    }

    li svg {
        opacity: 0.6;
    }
`

export const ConfirmBox = styled(ModalBase)`
    max-width: min(28rem, calc(100% - 2rem));
    gap: 1.5rem;
    padding: 2rem;
    color: var(--foreground);

    h1 {
        font-size: 1.5rem;
    }

    p {
        text-align: center;
        line-height: 1.5;
        overflow-wrap: anywhere;
    }

    .actions {
        display: flex;
        flex-wrap: wrap;
        gap: 0.75rem;
    }

    button {
        flex: 1 1 9rem;
        justify-content: center;
    }

    button:focus-visible {
        outline: 0.15rem solid var(--foreground);
        outline-offset: 0.2rem;
    }
`
