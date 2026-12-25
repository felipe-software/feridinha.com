import { ModalBase } from "@/components/ViewFileModal"
import styled from "styled-components"

export const Container = styled(ModalBase)`
    max-width: 35rem;
    align-items: center;
    gap: 1.25rem;
    padding: 1.5rem 2rem;

    p {
        color: var(--foreground);
        text-align: center;
    }

    .hint {
        opacity: 0.7;
    }
`

export const Sites = styled.div`
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.75rem;

    a {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        padding: 0.75rem 1rem;
        border-radius: var(--border-radius-s);
        background-color: var(--base);
        color: var(--foreground);
        font-weight: 500;
        text-decoration: none;
        transition: transform 0.2s;

        &:hover {
            transform: scale(1.05);
        }

        &:active {
            transform: scale(0.97);
        }

        &:focus-visible {
            outline: 0.15rem solid var(--foreground);
            outline-offset: 0.2rem;
        }

        @media (prefers-reduced-motion: reduce) {
            transition: none;
        }
    }
`
