import { Frame, Showcase, Stage } from "@/components/landing/FeaturesBox/ExtensionDemo/styles"
import styled, { css, keyframes } from "styled-components"

const SMALL_TYPE = "@media (max-width: 80rem)"
const STACKED = "@media (max-width: 56rem)"
const NARROW = "@media (max-width: 39rem)"
const SPRING = "cubic-bezier(0.3, 1.2, 0.4, 1)"

const pop = keyframes`
    from {
        opacity: 0;
        scale: 0.94;
        translate: 0 1.25rem;
    }
`

export const Dialog = styled.div`
    display: flex;
    justify-content: center;
    width: 100%;
    max-height: 100dvh;
    padding: 1.5rem;
    overflow: hidden auto;
    scrollbar-width: none;

    ${NARROW} {
        padding: 1rem;
    }
`

export const Card = styled.div`
    --demo-height: 31rem;
    position: relative;
    display: flex;
    width: min(100%, 60rem);
    min-height: var(--demo-height);
    border-radius: 1.5rem;
    background-color: var(--base-dark);
    color: var(--foreground);
    animation: ${pop} 0.45s ${SPRING};

    ${SMALL_TYPE} {
        zoom: 1.1667;
    }

    ${STACKED} {
        flex-direction: column;
        max-width: 40rem;
    }

    ${NARROW} {
        --demo-height: 23rem;
    }

    @media (max-height: 40rem) {
        zoom: 1;
    }

    @media (prefers-reduced-motion: reduce) {
        animation: none;
    }

    .close {
        position: absolute;
        z-index: 2;
        top: 0.875rem;
        right: 0.875rem;
        display: flex;
        align-items: center;
        justify-content: center;
        width: 2.75rem;
        height: 2.75rem;
        border: none;
        border-radius: 0.875rem;
        background-color: var(--dracula-base);
        color: inherit;
        cursor: pointer;

        svg {
            width: 1.25rem;
            height: 1.25rem;
        }

        &:hover {
            background-color: var(--dracula-gray);
        }

        &:focus-visible {
            outline: 0.15rem solid var(--foreground);
        }

        ${STACKED} {
            top: calc(var(--demo-height) + 0.875rem);
        }
    }
`

export const Demo = styled.div`
    position: relative;
    flex: 1;
    overflow: hidden;
    border-radius: 1.5rem 0 0 1.5rem;
    background-color: var(--extension-purple);

    ${STACKED} {
        flex: none;
        height: var(--demo-height);
        border-radius: 1.5rem 1.5rem 0 0;
    }
`

export const DemoShowcase = styled(Showcase)`
    --size: 0.85;

    && {
        --zoom: 1;
        --shift: 0rem;
    }

    ${NARROW} {
        &[data-network="twitter"] {
            --size: 1;
        }

        &[data-network="instagram"] {
            --size: 0.68;
        }

        &[data-network="tiktok"] {
            --size: 0.65;
        }

        &[data-network="reddit"] {
            --size: 0.92;
        }
    }

    ${Stage} {
        scale: var(--size);
        transition: scale 0.85s 0.1s ${SPRING};
    }

    ${Frame} {
        box-shadow: 0 1.5rem 3rem color-mix(in srgb, var(--base-dark) 35%, transparent);
    }
`

export const Content = styled.div`
    display: flex;
    flex: none;
    flex-direction: column;
    align-items: center;
    gap: 2rem;
    width: 23rem;
    padding: 2rem;
    text-align: center;

    ${STACKED} {
        gap: 1.75rem;
        width: 100%;
        padding: 1.75rem 1.5rem;
    }

    .intro {
        display: flex;
        flex: 1;
        flex-direction: column;
        justify-content: center;
        gap: 1rem;
    }

    h1 {
        font-size: 1.875rem;
        line-height: 1.1;
        letter-spacing: -0.035em;
    }

    p {
        color: color-mix(in srgb, var(--foreground) 66%, var(--base));
        font-size: 1.0625rem;
        line-height: 1.45;
        text-wrap: balance;
    }

    .stores {
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
    }
`

const currentStore = css`
    background-color: var(--foreground);
    color: var(--base-dark);

    &:hover {
        background-color: color-mix(in srgb, var(--foreground) 88%, var(--base-dark));
    }
`

export const StoreLink = styled.a<{ $isCurrent: boolean }>`
    display: flex;
    align-items: center;
    gap: 0.875rem;
    height: 3.25rem;
    padding-inline: 1.5rem;
    border-radius: 0.875rem;
    background-color: var(--dracula-base);
    color: var(--foreground);
    font-size: 1.0625rem;
    font-weight: 700;
    white-space: nowrap;
    text-decoration: none;
    transition: background-color 0.2s;

    img {
        width: 1.5rem;
        height: 1.5rem;
    }

    &:hover {
        background-color: var(--dracula-gray);
    }

    ${({ $isCurrent }) => $isCurrent && currentStore}

    &:focus-visible {
        outline: 0.15rem solid var(--foreground);
        outline-offset: 0.125rem;
    }
`
