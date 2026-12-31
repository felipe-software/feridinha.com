import styled from "styled-components"

const NARROW = "@media (max-width: 39rem)"

export const Lens = styled.span`
    position: absolute;
    right: 1rem;
    bottom: -0.75rem;
    display: flex;
    flex-direction: column;
    width: 7rem;
    height: 7rem;
    overflow: hidden;
    border: 0.25rem solid var(--foreground);
    border-radius: 50%;
    background-color: var(--base-dark);
    box-shadow: 0 0.75rem 1.5rem color-mix(in srgb, var(--base-dark) 35%, transparent);

    img {
        width: 100%;
        height: 48%;
        object-fit: cover;
    }

    .actions {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        padding: 0.25rem 0 0 1.25rem;

        > svg {
            width: 1.25rem;
            height: 1.25rem;
            opacity: 0.6;
        }
    }

    .import {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 2.25rem;
        height: 2.25rem;
        border-radius: 50%;
        background-color: color-mix(in srgb, var(--extension-purple) 25%, var(--base-dark));
        color: var(--extension-purple);

        svg {
            width: 1.25rem;
            height: 1.25rem;
            overflow: visible;
            fill: currentColor;
        }
    }

    ${NARROW} {
        right: 0.75rem;
    }
`

export const Banner = styled.button`
    && {
        position: absolute;
        z-index: 2;
        top: calc(50% + var(--baseline) + 1.5rem);
        left: 50%;
        display: flex;
        flex-direction: column;
        justify-content: center;
        gap: 0.5rem;
        width: 35rem;
        padding: 1rem 1.5rem;
        border: none;
        border-radius: 1.5rem;
        background-color: color-mix(in srgb, var(--extension-purple) 88%, var(--base-dark));
        color: var(--foreground);
        cursor: pointer;
        translate: -50%;
        transition: background-color 0.2s;
    }

    &&:hover {
        background-color: var(--extension-purple);
    }

    &:focus-visible {
        outline: 0.15rem solid var(--foreground);
        outline-offset: 0.2rem;
    }

    .headline {
        font-size: 1.5rem;
        font-weight: 700;
        line-height: 1.2;
        letter-spacing: -0.035em;
    }

    .row,
    .logos {
        display: flex;
        align-items: center;
    }

    .row {
        gap: 1rem;
    }

    .logos {
        gap: 0.625rem;
        font-size: 2.375rem;
    }

    .install {
        display: flex;
        align-items: center;
        height: 2.375rem;
        padding-inline: 1.125rem;
        border-radius: 0.75rem;
        background-color: var(--foreground);
        color: var(--base-dark);
        font-size: 1rem;
        font-weight: 700;
    }

    ${NARROW} {
        && {
            top: calc(50% + var(--baseline) + 1rem);
            width: calc((100vw - 2rem) / var(--zoom));
            padding: 1.125rem;
        }

        .headline {
            font-size: 1.375rem;
        }

        .row {
            flex-direction: column;
            align-items: flex-start;
            gap: 0.75rem;
        }

        .logos {
            gap: 0.625rem;
            font-size: 2rem;
        }
    }
`
