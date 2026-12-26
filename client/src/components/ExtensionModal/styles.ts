import { ModalBase } from "@/components/ViewFileModal"
import styled, { css, keyframes } from "styled-components"

const POST_SCALE = 0.58
const LENS_ZOOM = 2.7
const IMPORT_BUTTON_CENTER = { right: "6.125rem", bottom: "2.125rem" }

export const Container = styled(ModalBase)`
    max-width: 28rem;
    gap: 0;
    padding: 0;
    overflow-x: hidden;

    .content {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 1.25rem;
        padding: 2rem;
    }

    h1 {
        font-size: 2.25rem;
        line-height: 1.1;
        letter-spacing: -0.04em;
        text-wrap: balance;
    }

    p {
        color: var(--foreground);
        font-size: 1.15rem;
        line-height: 1.45;
        text-align: center;
        text-wrap: balance;
    }

    .hint {
        font-size: 1rem;
        opacity: 0.7;
    }
`

export const Demo = styled.div<{ $isMissing: boolean }>`
    position: relative;
    flex: none;
    height: 21rem;
    overflow: hidden;
    background-color: var(--extension-purple);
    transition: filter 0.3s;
    ${({ $isMissing }) => $isMissing && "filter: grayscale(1) brightness(0.75);"}

    .focus {
        position: absolute;
        bottom: 7.25rem;
        left: calc(50% + 5.25rem);
    }

    @media (prefers-reduced-motion: reduce) {
        transition: none;
    }
`

export const Post = styled.div`
    position: absolute;
    right: -${IMPORT_BUTTON_CENTER.right};
    bottom: -${IMPORT_BUTTON_CENTER.bottom};
    width: 35rem;
    padding: 2rem 1rem 1rem 4.25rem;
    border-radius: 1.125rem;
    background-color: var(--base-dark);
    color: var(--foreground);

    img {
        display: block;
        width: 100%;
        aspect-ratio: 45 / 32;
        object-fit: cover;
        border-radius: var(--border-radius-l);
    }

    .actions {
        display: flex;
        align-items: center;
        justify-content: space-between;
        height: 2.25rem;
        margin-top: 0.5rem;
        margin-right: -0.5rem;
        font-size: 0.8125rem;

        > span {
            display: flex;
            align-items: center;
            gap: 0.3rem;
        }

        svg {
            width: 1.25rem;
            height: 1.25rem;
        }

        > span,
        .end > svg {
            opacity: 0.6;
        }
    }

    .end {
        display: flex;

        > svg {
            box-sizing: content-box;
            padding: 0.5rem;
        }
    }
`

export const Miniature = styled.div`
    position: absolute;
    zoom: ${POST_SCALE};

    ${Post} {
        box-shadow: 0 2rem 4rem color-mix(in srgb, var(--base-dark) 45%, transparent);
    }
`

const appear = keyframes`
    from {
        scale: 0;
    }
`

export const Lens = styled.div`
    position: absolute;
    top: -6rem;
    left: -6rem;
    width: 12rem;
    height: 12rem;
    overflow: hidden;
    border-radius: 50%;
    background-color: var(--extension-purple);
    box-shadow:
        0 0 0 0.35rem var(--foreground),
        0 1.25rem 2.5rem color-mix(in srgb, var(--base-dark) 50%, transparent);
    animation: ${appear} 0.7s 0.15s cubic-bezier(0.2, 1.3, 0.4, 1) backwards;

    @media (prefers-reduced-motion: reduce) {
        animation: none;
    }
`

export const Magnified = styled.div`
    position: absolute;
    top: 50%;
    left: 50%;
    zoom: ${POST_SCALE * LENS_ZOOM};
`

export const ImportButton = styled.button`
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 2.25rem;
    height: 2.25rem;
    border: none;
    border-radius: 50%;
    background: none;
    color: var(--foreground);

    svg {
        overflow: visible;
        fill: currentColor;
    }

    &.active {
        background-color: color-mix(in srgb, var(--extension-purple) 25%, transparent);
        color: var(--extension-purple);
        transition: background-color 0.2s;

        &:not(:disabled) {
            cursor: pointer;
        }

        &:not(:disabled):hover {
            background-color: color-mix(in srgb, var(--extension-purple) 40%, transparent);
        }

        &:not(:disabled):active {
            background-color: color-mix(in srgb, var(--extension-purple) 55%, transparent);
        }

        &:focus-visible {
            outline: 0.12rem solid var(--foreground);
        }
    }
`

export const Copied = styled.p<{ $isShown: boolean }>`
    && {
        position: absolute;
        top: 5.5rem;
        left: 0;
        translate: -50% -50%;
        padding: 0.5rem 1rem;
        border-radius: var(--border-radius-l);
        background-color: var(--base-dark);
        color: var(--foreground);
        font-weight: 700;
        line-height: 1.2;
        white-space: nowrap;
        pointer-events: none;
        opacity: 0;
        scale: 0.8;
        transition:
            opacity 0.2s,
            scale 0.35s cubic-bezier(0.2, 1.6, 0.4, 1);

        ${({ $isShown }) =>
            $isShown &&
            css`
                opacity: 1;
                scale: 1;
            `}

        @media (prefers-reduced-motion: reduce) {
            transition: none;
        }
    }
`

export const Sites = styled.div`
    display: flex;
    justify-content: center;
    gap: 0.75rem;

    a {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 4rem;
        height: 3.75rem;
        border-radius: var(--border-radius-m);
        background-color: var(--dracula-base);
        color: var(--foreground);
        font-size: 1.6rem;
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
