import { motion } from "motion/react"
import styled, { css } from "styled-components"

export const Banner = styled.div`
    position: relative;
    flex: none;
    height: 21rem;
    overflow: hidden;
    background-color: var(--gold);
`

const bannerDrawing = css`
    position: absolute;
    top: 0;
    left: calc(50% - 14rem);
    width: 28rem;
    height: 21rem;
    pointer-events: none;
`

export const Pattern = styled.svg`
    ${bannerDrawing}
    opacity: 0.11;

    text {
        fill: var(--gold-ink);
        font-weight: 800;
        letter-spacing: -0.015em;
        text-anchor: middle;
    }
`

export const Cord = styled.svg`
    ${bannerDrawing}
    overflow: visible;

    path {
        fill: none;
        stroke: var(--gold-ink);
        stroke-width: 28;
        stroke-linejoin: round;
    }
`

export const Badge = styled(motion.button)`
    position: absolute;
    top: 4.75rem;
    left: calc(50% - 10.625rem);
    width: 21.25rem;
    height: 14.125rem;
    border: none;
    border-radius: 1.25rem;
    background: none;
    color: var(--foreground);
    text-align: left;
    transform-origin: 50% -1.75rem;
    perspective: 69rem;
    cursor: grab;

    &:active {
        cursor: grabbing;
    }

    @media (prefers-reduced-motion: reduce) {
        &,
        &:active {
            cursor: pointer;
        }
    }
`

export const Flipper = styled(motion.span)`
    position: absolute;
    inset: 0;
    transform-style: preserve-3d;
`

const side = css`
    position: absolute;
    inset: 0;
    overflow: hidden;
    border-radius: 1.25rem;
    background-color: var(--base-dark);
    box-shadow: 0 1.625rem 2.75rem color-mix(in srgb, var(--gold-ink) 38%, transparent);
    backface-visibility: hidden;

    &::before {
        content: "";
        position: absolute;
        top: 0.75rem;
        left: calc(50% - 1.6875rem);
        width: 3.375rem;
        height: 0.6875rem;
        border-radius: var(--border-radius-s);
        background-color: var(--gold);
    }

    &::after {
        content: "";
        position: absolute;
        inset: -40%;
        background: linear-gradient(
            115deg,
            transparent 42%,
            color-mix(in srgb, var(--foreground) 17%, transparent) 50%,
            transparent 58%
        );
        transform: translateX(var(--shine));
        pointer-events: none;
    }
`

export const Front = styled.span`
    ${side}
    display: flex;
    align-items: center;
    gap: 1.125rem;
    padding: 1.875rem 1.375rem 0.5rem;

    .photo {
        flex: none;
        width: 8rem;
        height: 8rem;
        border-radius: 0.875rem;
        background: var(--dracula-base) center / cover;
    }

    .identity {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        min-width: 0;
    }

    .identity > strong {
        display: -webkit-box;
        overflow: hidden;
        font-size: 1.5625rem;
        line-height: 1.2;
        letter-spacing: -0.035em;
        overflow-wrap: anywhere;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: 2;
    }

    .identity > strong + span {
        font-size: 1rem;
        line-height: 1.25;
        white-space: nowrap;
        opacity: 0.75;
    }
`

export const LimitPill = styled.span`
    display: flex;
    align-items: center;
    gap: 0.625rem;
    margin-top: 0.9375rem;
    padding: 0.4rem 0.9rem 0.4rem 0.4rem;
    border-radius: 0.78rem;
    background: var(--gold-gradient);
    color: var(--gold-ink);
    font-size: 1.6875rem;
    font-weight: 800;
    line-height: 1;
    letter-spacing: -0.015em;

    span {
        padding: 0.51rem 0.6rem;
        border-radius: var(--border-radius-m);
        background-color: var(--gold-ink);
        color: var(--gold-light);
        font-size: 1.4175rem;
    }
`

export const Back = styled.span`
    ${side}
    display: flex;
    flex-direction: column;
    gap: 0.875rem;
    padding: 2.25rem 1.375rem 0;
    transform: rotateY(180deg);

    > strong {
        color: var(--gold-light);
        font-size: 2.75rem;
        font-weight: 800;
        line-height: 1;
        letter-spacing: -0.055em;
        font-variant-numeric: tabular-nums;
    }

    .files {
        display: grid;
        grid-template-columns: repeat(5, 1fr);
        gap: 0.4375rem;
    }

    .files > span {
        height: 3.125rem;
        border-radius: var(--border-radius-m);
        background-color: var(--dracula-base);
    }

    .files b {
        display: flex;
        align-items: center;
        justify-content: center;
        height: 100%;
        border-radius: var(--border-radius-m);
        background-color: var(--gold-light);
        color: var(--gold-ink);
        font-size: 1.0625rem;
        font-weight: 800;
        letter-spacing: -0.03em;
        clip-path: polygon(0 0, 74% 0, 100% 27%, 100% 100%, 0 100%);
    }
`

export const Clasp = styled.span`
    position: absolute;
    top: -2.6875rem;
    left: calc(50% - 1.3125rem);
    width: 2.625rem;
    height: 1.6875rem;
    border-radius: var(--border-radius-m);
    background-color: var(--base-dark);
    box-shadow: inset 0 0 0 0.1875rem color-mix(in srgb, var(--foreground) 13%, transparent);

    &::after {
        content: "";
        position: absolute;
        top: 1.4375rem;
        left: calc(50% - 0.6875rem);
        width: 1.375rem;
        height: 2.125rem;
        border-radius: 0.4375rem;
        background-color: var(--foreground);
        box-shadow:
            inset 0 0 0 0.3125rem var(--foreground),
            inset 0 0 0 0.5625rem color-mix(in srgb, var(--foreground) 65%, var(--dracula-gray));
    }
`
