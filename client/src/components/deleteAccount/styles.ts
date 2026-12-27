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
    max-width: 34rem;
    margin: auto;
    padding: 2rem;

    display: flex;
    flex-direction: column;
    gap: 1.5rem;

    color: var(--foreground);
    background-color: var(--base-dark);
    border-radius: var(--border-radius-l);

    ul {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
        padding-left: 1.25rem;
        list-style: disc;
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

    .hint {
        font-size: 0.9rem;
        opacity: 0.75;
    }

    .action {
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
    }
`
