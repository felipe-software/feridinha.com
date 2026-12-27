import styled, { keyframes } from "styled-components"

const fadeOut = keyframes`
    to {
        opacity: 0;
    }
`

export const Stage = styled.span`
    position: absolute;
    bottom: -2.625rem;
    left: 50%;
    width: min(21.25rem, 100vw - 2rem);
    height: 16.5625rem;
    translate: -50%;
    visibility: hidden;
    pointer-events: none;
`

export const Container = styled.button`
    position: relative;
    display: flex;
    align-items: flex-end;
    justify-content: center;
    height: 2.25rem;
    margin: 0.25rem;
    padding: 0;
    border: none;
    border-radius: var(--border-radius-l);
    background: none;
    color: inherit;
    cursor: pointer;
    transition: height 0.4s var(--hover-transition);

    .limit-notice {
        margin: 0;
        white-space: nowrap;
    }

    &[data-golden="true"] {
        width: 11.875rem;
        height: 4.125rem;

        .limit-notice {
            animation: ${fadeOut} 0.12s linear forwards;
        }

        ${Stage} {
            visibility: visible;
        }
    }

    &:focus-visible {
        outline: 0.125rem solid var(--nav-highlight);
        outline-offset: 0.25rem;
    }

    @media (prefers-reduced-motion: reduce) {
        transition: none;

        &[data-golden="true"] .limit-notice {
            animation-duration: 0s;
        }
    }
`
