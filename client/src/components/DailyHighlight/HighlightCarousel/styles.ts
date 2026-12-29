import { HighlightPhoto } from "@/components/DailyHighlight/styles"
import { Showcase } from "@/components/landing/FeaturesBox/ExtensionDemo/styles"
import styled from "styled-components"

const SPRING = "cubic-bezier(0.3, 1.2, 0.4, 1)"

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

    &::after {
        content: "";
        position: absolute;
        inset: 0;
        background-color: var(--base-dark);
        opacity: 0;
        transition: opacity 0.2s;
        pointer-events: none;
    }

    &:has(> button:not(:hover))::after {
        opacity: 0.35;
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

    svg {
        width: 1.625rem;
        height: 1.625rem;
        stroke-width: 3;
        translate: ${({ $side }) => ($side === "left" ? "-0.0625rem" : "0.0625rem")};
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
    visibility: hidden;
    opacity: 0;
    transition: opacity 0.4s 0.55s;

    ${Showcase}[data-open="true"] & {
        visibility: visible;
        opacity: 1;
    }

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
