import { ModalBase } from "@/components/ViewFileModal"
import styled, { css, keyframes } from "styled-components"

const POST_SCALE = 0.58
const LENS_ZOOM = 2.7
const WAVE = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 56 16'%3E%3Cpath d='M-28 16V8Q-14 20 0 8T28 8T56 8T84 8V16Z'/%3E%3C/svg%3E")`
const IMPORT_BUTTON_CENTER = { right: "6.125rem", bottom: "2.125rem" }

export const Container = styled(ModalBase)`
    max-width: 28rem;
    max-height: calc(100dvh - 2rem);
    gap: 0;
    padding: 0;
    overflow-x: hidden;
`

export const Intro = styled.div<{ $isMissing: boolean; $hasWave: boolean }>`
    position: relative;
    flex: none;
    overflow: hidden;
    padding-bottom: ${({ $hasWave }) => ($hasWave ? "3rem" : "2rem")};
    background-color: ${({ $isMissing }) => ($isMissing ? "var(--dracula-gray)" : "var(--extension-purple)")};
    transition: background-color 0.3s;

    ${({ $hasWave }) =>
        $hasWave &&
        css`
            &::after {
                content: "";
                position: absolute;
                right: 0;
                bottom: -0.0625rem;
                left: 0;
                height: 1.0625rem;
                background-color: var(--base-dark);
                mask: ${WAVE} center / 3.5rem 100% round;
            }
        `}

    .content {
        position: relative;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 1rem;
        padding-inline: 2rem;
    }

    .login button {
        --login-accent: var(--base-dark);
        --login-foreground: var(--foreground);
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
        font-weight: 500;
        line-height: 1.45;
        text-align: center;
        text-wrap: balance;
    }

    @media (prefers-reduced-motion: reduce) {
        transition: none;
    }
`

export const Demo = styled.div<{ $isMissing: boolean }>`
    position: relative;
    flex: none;
    height: 20.75rem;
    transition: filter 0.3s;
    ${({ $isMissing }) => $isMissing && "filter: grayscale(1) brightness(0.75);"}

    .focus {
        position: absolute;
        bottom: 8.5rem;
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
        top: 4.75rem;
        left: 0;
        translate: -50% -50%;
        padding: 0.5rem 1rem;
        border-radius: var(--border-radius-l);
        background-color: var(--base-dark);
        color: var(--foreground);
        font-weight: 700;
        line-height: 1.2;
        width: max-content;
        max-width: 14rem;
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

export const Settings = styled.section`
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
    padding: 1.25rem 2rem 2rem;

    h2 {
        padding-bottom: 0.25rem;
        color: var(--foreground);
        font-size: 1.15rem;
        font-weight: 700;
    }
`

export const Switch = styled.button`
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    width: 100%;
    padding: 0.875rem 1rem;
    border: none;
    border-radius: var(--border-radius-m);
    background-color: var(--dracula-base);
    color: var(--foreground);
    font-size: 1rem;
    text-align: left;
    cursor: pointer;

    &:hover {
        background-color: color-mix(in srgb, var(--dracula-base) 85%, var(--foreground));
    }

    &:focus-visible {
        outline: 0.15rem solid var(--foreground);
        outline-offset: 0.2rem;
    }

    .track {
        display: flex;
        flex: none;
        width: 2.75rem;
        padding: 0.1875rem;
        border-radius: 1rem;
        background-color: var(--dracula-gray);
        transition: background-color 0.2s;
    }

    .thumb {
        width: 1.125rem;
        height: 1.125rem;
        border-radius: 50%;
        background-color: var(--foreground);
        transition: translate 0.2s;
    }

    &:active .thumb {
        scale: 0.9;
    }

    &[aria-checked="true"] {
        .track {
            background-color: var(--extension-purple);
        }

        .thumb {
            translate: 1.25rem;
        }
    }

    @media (prefers-reduced-motion: reduce) {
        .track,
        .thumb {
            transition: none;
        }
    }
`
