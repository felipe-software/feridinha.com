import styled, { keyframes } from "styled-components"

const hop = keyframes`
    40% { transform: translateY(-1.25rem) scale(1.03); }
`

const appear = keyframes`
    from { opacity: 0; transform: translateY(0.5rem); }
`

export const Overlay = styled.div`
    display: flex;
    width: 100%;
    height: 100%;
    padding-block: 1.75rem 1rem;
    overflow: hidden auto;
    overscroll-behavior: contain;

    @media (max-width: 45rem) {
        padding-top: 3.5rem;
    }

    @media (prefers-reduced-motion: reduce) {
        & * {
            animation: none !important;
            transition: none !important;
        }
    }
`

export const Dialog = styled.div`
    position: relative;
    width: min(100% - 2rem, 38rem);
    margin: auto;
    color: var(--foreground);
    font-size: 1.0625rem;
    line-height: 1.4;
    outline: none;

    .close {
        position: absolute;
        z-index: 3;
        top: -1.5rem;
        right: -3.25rem;
        display: flex;
        align-items: center;
        justify-content: center;
        width: 2.75rem;
        height: 2.75rem;
        border: none;
        border-radius: var(--border-radius-m);
        background-color: var(--base-dark);
        color: inherit;
        font-size: 1.25rem;
        cursor: pointer;
    }

    .close:hover {
        background-color: var(--dracula-gray);
    }

    .close:focus-visible {
        outline: 0.15rem solid var(--foreground);
        outline-offset: 0.1rem;
    }

    .card {
        border-radius: var(--border-radius-l);
        background-color: var(--base-dark);
        box-shadow: 0 2rem 4rem var(--shadow);
    }

    .band {
        height: 9rem;
        border-radius: var(--border-radius-l) var(--border-radius-l) 0 0;
        background: url("/gg/cover-gg.webp") 30% 0 / cover;
    }

    @media (max-width: 45rem) {
        .close {
            top: -2rem;
            right: 0;
        }

        .band {
            height: 6.75rem;
        }
    }
`

export const Note = styled.div`
    position: relative;
    z-index: 2;
    width: 45rem;
    margin: -2rem -3.5rem -10rem;
    filter: drop-shadow(0 1rem 1rem var(--shadow));

    canvas {
        display: block;
        width: 100%;
    }

    &[data-paid="true"] {
        animation: ${hop} 0.8s 0.2s cubic-bezier(0.2, 0.8, 0.2, 1);
    }

    @media (max-width: 45rem) {
        width: calc(100% + 1.5rem);
        margin: 0 -0.75rem -7.5rem;
    }
`

export const HeightFrame = styled.div`
    overflow: hidden;
    transition: height 0.4s cubic-bezier(0.2, 0.8, 0.2, 1);
`

export const Step = styled.div`
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
    padding: 1.75rem;
    animation: ${appear} 0.3s cubic-bezier(0.2, 0.8, 0.2, 1);

    &.centered {
        text-align: center;
    }

    .heading {
        display: flex;
        flex-direction: column;
        gap: 0.375rem;
    }

    h2 {
        font-size: 1.75rem;
        letter-spacing: -0.03em;
        line-height: 1.15;
    }

    p {
        color: var(--foreground-muted);
        text-wrap: balance;
    }

    button {
        justify-content: center;
        min-height: 3.25rem;
        font-size: 1.125rem;
        font-weight: 700;
    }

    button:not(:disabled):hover {
        transform: scale(1.02);
    }

    .footnote {
        font-size: 1rem;
    }

    @media (max-width: 45rem) {
        padding: 1.5rem 1.25rem;
    }
`

export const PixLayout = styled.div`
    display: flex;
    align-items: center;
    gap: 1.5rem;

    .details {
        display: flex;
        flex: 1;
        flex-direction: column;
        gap: 1.5rem;
        min-width: 0;
    }

    .deadline {
        display: flex;
        flex-direction: column;
        gap: 0.375rem;
    }

    h2 {
        color: var(--foreground-muted);
        font-size: 1.0625rem;
        font-weight: 400;
        letter-spacing: normal;
        line-height: 1.4;
    }

    strong {
        color: var(--gold-light);
        font-size: 3.5rem;
        font-variant-numeric: tabular-nums;
        font-weight: 800;
        letter-spacing: -0.05em;
        line-height: 1;
    }

    .options {
        display: flex;
        flex-direction: column;
        gap: 0.625rem;
    }

    .code {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        padding: 0.375rem 0.375rem 0.375rem 0.875rem;
        border-radius: 0.75rem;
        background-color: var(--base);
    }

    .code:has(input:focus-visible) {
        outline: 0.15rem solid var(--foreground);
        outline-offset: 0.1rem;
    }

    input {
        flex: 1;
        min-width: 0;
        border: none;
        outline: none;
        background: none;
        color: var(--foreground-muted);
        font-family: ui-monospace, monospace;
        font-size: 1rem;
        text-overflow: ellipsis;
    }

    .code button {
        flex: none;
        min-height: 2.75rem;
        padding-inline: 0.875rem;
        font-size: 1rem;
    }

    @media (max-width: 45rem) {
        gap: 1rem;

        .details {
            gap: 1rem;
        }

        strong {
            font-size: 3rem;
        }
    }

    @media (max-width: 22rem) {
        flex-direction: column;

        .details {
            align-self: stretch;
        }
    }
`

export const QrCodeFrame = styled.div`
    position: relative;
    flex: none;
    width: 18.5rem;
    aspect-ratio: 1;
    padding: 0.875rem;

    svg {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
    }

    rect {
        fill: none;
        stroke: var(--dracula-base);
        stroke-width: 2;
    }

    .time-left {
        stroke: var(--gold);
        stroke-linecap: round;
        transition: stroke-dasharray 1s linear;
    }

    .qr-code {
        position: relative;
        display: block;
        width: 100%;
        height: 100%;
        border-radius: 0.75rem;
        background-color: var(--qr-paper);
    }

    @media (max-width: 45rem) {
        width: 12.5rem;
        padding: 0.625rem;
    }
`

export const PlanGrid = styled.fieldset`
    display: grid;
    grid-template-columns: 1fr 1.05fr;
    gap: 0.625rem;
    min-width: 0;
    border: none;
    text-align: left;

    legend {
        position: absolute;
        width: 0.0625rem;
        height: 0.0625rem;
        overflow: hidden;
        clip-path: inset(50%);
    }

    label {
        position: relative;
        display: grid;
        grid-template-columns: 1fr auto;
        align-content: center;
        align-items: center;
        column-gap: 0.5rem;
        padding: 0.875rem 1.125rem;
        border-radius: 0.75rem;
        background-color: var(--base);
        white-space: nowrap;
        cursor: pointer;
        transition:
            background-color 0.15s,
            box-shadow 0.15s;
    }

    label:hover {
        background-color: var(--dracula-base);
    }

    label:has(input:checked) {
        background-color: var(--gold-surface);
        box-shadow: inset 0 0 0 0.125rem var(--gold);
    }

    label:has(input:focus-visible) {
        outline: 0.15rem solid var(--foreground);
        outline-offset: 0.15rem;
    }

    input {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        opacity: 0;
        cursor: inherit;
    }

    .duration {
        font-weight: 600;
    }

    .price {
        grid-area: 1 / 2 / 3;
        font-size: 1.375rem;
        letter-spacing: -0.02em;
    }

    input:checked ~ .price,
    .savings {
        color: var(--gold-light);
    }

    .per-month {
        color: var(--foreground-muted);
        font-size: 1rem;
    }

    .savings {
        font-weight: 600;
    }

    label:first-of-type {
        grid-row: span 2;
        grid-template-columns: 1fr;
        gap: 0.25rem;
        padding: 1.25rem 1.5rem;
    }

    label:first-of-type .duration {
        font-size: 1.25rem;
    }

    label:first-of-type .price {
        grid-area: auto;
        font-size: 3rem;
        font-weight: 800;
        letter-spacing: -0.05em;
        line-height: 1.1;
    }

    &:disabled label {
        cursor: wait;
        opacity: 0.6;
    }

    @media (max-width: 45rem) {
        label {
            padding: 0.75rem 0.875rem;
        }

        label:first-of-type {
            padding: 1rem;
        }

        label:first-of-type .price {
            font-size: 2.375rem;
        }

        label:not(:first-of-type) .price {
            grid-row: 1;
            font-size: 1.25rem;
        }

        label:not(:first-of-type) .per-month {
            grid-column: span 2;
        }
    }

    @media (max-width: 22rem) {
        grid-template-columns: 1fr;

        label:first-of-type {
            grid-row: auto;
        }
    }
`
