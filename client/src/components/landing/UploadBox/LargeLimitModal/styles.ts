import { ModalBase } from "@/components/ViewFileModal"
import styled from "styled-components"

export const Container = styled(ModalBase)`
    max-width: 28rem;
    max-height: 100dvh;
    gap: 0;
    padding: 0;
    overflow-x: hidden;
    color: var(--foreground);
    outline: none;

    .content {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 1.25rem;
        padding: 2rem;
    }

    h2 {
        font-size: 2.25rem;
        line-height: 1.1;
        letter-spacing: -0.04em;
        text-align: center;
        text-wrap: balance;
    }

    p {
        font-size: 1.15rem;
        line-height: 1.45;
        text-align: center;
        text-wrap: balance;
    }

    b,
    .limits strong,
    .limits svg {
        color: var(--gold-light);
    }

    .limits {
        display: flex;
        gap: 0.625rem;
        width: 100%;
        list-style: none;
    }

    .limits li {
        display: flex;
        flex: 1;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 0.4375rem;
        min-height: 7.375rem;
        padding: 0.875rem 0.5rem;
        border-radius: var(--border-radius-m);
        background-color: var(--dracula-base);
        line-height: 1.3;
        text-align: center;
        text-wrap: balance;
    }

    .limits strong {
        font-size: 1.9375rem;
        line-height: 1.1;
        letter-spacing: -0.04em;
    }

    .limits svg {
        width: 2.0625rem;
        height: 2.0625rem;
    }

    .content > button {
        padding: 0.8125rem 1.625rem;
        font-size: 1.0625rem;
        font-weight: 600;
    }

    button:focus-visible {
        outline: 0.15rem solid var(--foreground);
        outline-offset: 0.2rem;
    }
`
