import { Backdrop, Fitted, HighlightPhoto } from "@/components/DailyHighlight/styles"
import styled, { keyframes } from "styled-components"

const SPRING = "cubic-bezier(0.3, 1.2, 0.4, 1)"
const DISTANCE = "max(var(--offset), -1 * var(--offset))"
const CROP = `min(1, ${DISTANCE} * 1.8)`

const appear = keyframes`
    from {
        opacity: 0;
    }
`

export const CarouselPhoto = styled(HighlightPhoto)`
    --side: 0rem;
    --photo-radius: 0rem;
`

export const Track = styled.div`
    display: flex;
    gap: 0.5rem;
    height: 100%;
    padding-inline: 1rem;
    overflow-x: auto;
    overscroll-behavior-x: contain;
    scroll-behavior: smooth;
    scroll-snap-type: x mandatory;
    scrollbar-width: none;

    @media (prefers-reduced-motion: reduce) {
        scroll-behavior: auto;
    }
`

export const Slide = styled.div`
    position: relative;
    isolation: isolate;
    flex: none;
    width: calc(100% - var(--peek));
    height: 100%;
    overflow: hidden;
    border-radius: 1rem;
    background-color: var(--dracula-base);
    scroll-snap-align: center;

    && ${Fitted} > :first-child {
        translate: calc(var(--offset) * -45%);
    }

    && ${Backdrop} {
        filter: blur(calc(1.5rem * (1 - ${CROP}))) brightness(calc(0.55 + 0.45 * ${CROP}));
        scale: calc(1.2 - 0.2 * ${CROP});
    }

    && ${Backdrop} .preview {
        object-position: 50% 25%;
    }

    && ${Backdrop} ~ * {
        opacity: calc(1 - ${CROP}) !important;
    }

    &::after {
        content: "";
        position: absolute;
        inset: 0;
        background-color: var(--base-dark);
        opacity: calc(${DISTANCE} * 0.35);
        transition: opacity 0.2s;
        pointer-events: none;
    }

    &:has(> button:hover)::after {
        opacity: 0;
    }
`

export const PeekButton = styled.button`
    position: absolute;
    inset: 0;
    width: 100%;
    border: none;
    background: none;
    cursor: pointer;
`

export const Arrow = styled.button<{ $side: "left" | "right" }>`
    position: absolute;
    top: 50%;
    ${({ $side }) => $side}: 0.875rem;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 2.75rem;
    height: 2.75rem;
    border: none;
    border-radius: 999rem;
    background-color: var(--foreground);
    color: var(--base-dark);
    font-size: 1.25rem;
    translate: 0 -50%;
    cursor: pointer;
    transition:
        opacity 0.2s,
        scale 0.35s ${SPRING};

    &:hover {
        scale: 1.08;
    }

    &:active {
        scale: 0.93;
    }

    &:focus-visible {
        outline: 0.15rem solid var(--purple-gradient);
        outline-offset: 0.125rem;
    }

    &:disabled {
        opacity: 0;
        scale: 0.6;
        pointer-events: none;
    }

    @media (max-width: 39rem) {
        ${({ $side }) => $side}: 0.5rem;
    }
`

export const Thumbnails = styled.div`
    position: absolute;
    right: 1.25rem;
    bottom: 1rem;
    display: flex;
    gap: 0.75rem;
    animation: ${appear} 0.4s 0.55s backwards;

    button {
        position: relative;
        width: 2.75rem;
        height: 2.75rem;
        overflow: hidden;
        border: none;
        border-radius: 0.75rem;
        background-color: var(--dracula-base);
        opacity: 0.55;
        cursor: pointer;
        transition:
            opacity 0.2s,
            box-shadow 0.2s;

        &:hover {
            opacity: 0.85;
        }

        &[aria-pressed="true"] {
            opacity: 1;
            box-shadow:
                0 0 0 0.125rem var(--base-dark),
                0 0 0 0.25rem var(--foreground);
        }

        &:focus-visible {
            opacity: 1;
            outline: 0.15rem solid var(--purple-gradient);
            outline-offset: 0.3125rem;
        }

        > * {
            position: absolute;
            inset: 0;
            border-radius: 0;
            background: none;
            pointer-events: none;
        }

        .preview {
            width: 100%;
            height: 100%;
            object-fit: cover;
        }
    }
`
