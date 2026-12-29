import { Showcase } from "@/components/landing/FeaturesBox/ExtensionDemo/styles"
import styled, { keyframes } from "styled-components"

const SPRING = "cubic-bezier(0.3, 1.2, 0.4, 1)"
const HEART_CENTER = "1.6875rem"
const LIKED = "color-mix(in srgb, var(--dracula-red) 75%, var(--base-dark))"
const REDUCED_MOTION = "@media (prefers-reduced-motion: reduce)"

const jelly = keyframes`
    14% { transform: scale(0.88, 0.84); }
    32% { transform: scale(1.2, 0.86); }
    48% { transform: scale(0.92, 1.14); }
    64% { transform: scale(1.07, 0.95); }
    82% { transform: scale(0.98, 1.02); }
`

const pop = keyframes`
    0% { transform: scale(0.75); }
    12% { transform: scale(0.4); animation-timing-function: cubic-bezier(0.2, 0.7, 0.3, 1); }
    32% { transform: scale(1.8) rotate(-18deg); }
    46% { transform: scale(1.55) rotate(14deg); }
    60% { transform: scale(0.8) rotate(-8deg); }
    75% { transform: scale(1.18) rotate(4deg); }
    88% { transform: scale(0.96); }
`

const deflate = keyframes`
    40% { transform: scale(0.75) rotate(8deg); }
`

const shockwave = keyframes`
    from { opacity: 0.9; box-shadow: 0 0 0 0 var(--dracula-red); }
    to { opacity: 0; box-shadow: 0 0 0 0.875rem var(--dracula-red); }
`

const roll = keyframes`
    from { opacity: 0; translate: 0 var(--from); }
`

const toss = keyframes`
    0% { opacity: 0; animation-timing-function: cubic-bezier(0.1, 0.7, 0.5, 1); }
    5% { opacity: 1; }
    45% { translate: 0 var(--peak); animation-timing-function: cubic-bezier(0.5, 0, 0.9, 0.6); }
    60% { opacity: 1; }
    100% { opacity: 0; translate: 0 calc(var(--peak) * 0.25); }
`

const drift = keyframes`
    to { transform: translateX(var(--x)) rotate(var(--spin)) scale(0.5); }
`

const rise = keyframes`
    to { translate: var(--x) var(--peak); }
`

const sway = keyframes`
    from { transform: translateX(-0.4rem) rotate(-14deg); }
    to { transform: translateX(0.4rem) rotate(14deg); }
`

const fade = keyframes`
    0% { opacity: 0; scale: 0; }
    15% { opacity: 1; scale: 1; }
    70% { opacity: 1; scale: 1; }
    100% { opacity: 0; scale: 0.6; }
`

export const LikeArea = styled.div`
    position: absolute;
    bottom: 1rem;
    left: var(--side);
    isolation: isolate;
    visibility: hidden;
    opacity: 0;
    transition: opacity 0.4s 0.55s;

    ${Showcase}[data-open="true"] & {
        visibility: visible;
        opacity: 1;
    }
`

export const Pill = styled.button`
    position: relative;
    isolation: isolate;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    height: 2.75rem;
    padding-inline: 1rem;
    border: none;
    border-radius: 999rem;
    background-color: var(--dracula-base);
    color: var(--foreground);
    font-size: 1.125rem;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    cursor: pointer;
    transition:
        background-color 0.2s,
        scale 0.35s ${SPRING};

    &::before,
    &::after {
        content: "";
        position: absolute;
        z-index: -1;
        inset: 0;
        border-radius: inherit;
    }

    &::before {
        background-color: ${LIKED};
        clip-path: circle(0 at ${HEART_CENTER} 50%);
        transition:
            clip-path 0.3s ease-out,
            background-color 0.2s;
    }

    &::after {
        z-index: -2;
        opacity: 0;
    }

    &:hover {
        background-color: var(--dracula-gray);
    }

    &:active {
        scale: 0.93;
        transition-duration: 0.2s, 0.1s;
    }

    &:focus-visible {
        outline: 0.15rem solid var(--purple-gradient);
        outline-offset: 0.125rem;
    }

    &[aria-pressed="true"]::before {
        clip-path: circle(120% at ${HEART_CENTER} 50%);
        transition:
            clip-path 0.45s cubic-bezier(0.3, 0, 0.2, 1),
            background-color 0.2s;
    }

    &[aria-pressed="true"]:hover::before {
        background-color: color-mix(in srgb, ${LIKED} 88%, var(--foreground));
    }

    ${LikeArea}[data-animation="like"] & {
        animation: ${jelly} 0.8s 0.05s ease-in-out;

        &::after {
            animation: ${shockwave} 0.6s 0.12s ease-out;
        }
    }
`

export const Heart = styled.span`
    position: relative;
    display: flex;

    svg {
        width: 1.375rem;
        height: 1.375rem;
    }

    .fill {
        position: absolute;
        inset: 0;
        fill: currentColor;
        scale: 0;
        transition: scale 0.2s ease-in;
    }

    ${Pill}[aria-pressed="true"] & .fill {
        scale: 1;
        transition: scale 0.25s 0.06s ${SPRING};
    }

    ${LikeArea}[data-animation="like"] & {
        animation: ${pop} 0.9s ease-in-out;
    }

    ${LikeArea}[data-animation="unlike"] & {
        animation: ${deflate} 0.35s ease-out;
    }
`

export const Count = styled.span`
    --from: 100%;

    ${LikeArea}[data-animation] & {
        animation: ${roll} 0.35s ${SPRING};
    }

    ${LikeArea}[data-animation="unlike"] & {
        --from: -100%;
    }
`

export const Burst = styled.div`
    position: absolute;
    z-index: -1;
    top: 50%;
    left: ${HEART_CENTER};
    pointer-events: none;

    ${REDUCED_MOTION} {
        display: none;
    }

    > * {
        position: absolute;
        width: var(--size);
        height: var(--size);
        margin: calc(var(--size) / -2);
        animation-duration: var(--duration);
        animation-delay: var(--delay);
        animation-fill-mode: both;
    }

    i {
        animation-name: ${toss}, ${drift};
        animation-timing-function: linear;
        border-radius: 0.125rem;
        background-color: var(--color);

        &:nth-of-type(even) {
            border-radius: 50%;
        }
    }

    svg {
        fill: var(--color);
        stroke: none;
        animation-name: ${rise}, ${sway}, ${fade};
        animation-duration: var(--duration), 0.55s, var(--duration);
        animation-timing-function: cubic-bezier(0.3, 0.5, 0.6, 1), ease-in-out, linear;
        animation-iteration-count: 1, 4, 1;
        animation-direction: normal, alternate, normal;
    }
`
