import styled, { css, keyframes } from "styled-components"

const MEDIUM = "@media (max-width: 51.875rem)"
const NARROW = "@media (max-width: 39rem)"
const SIDE_BY_SIDE = "@media (min-width: 61rem)"
const GLIDE = "cubic-bezier(0.65, 0, 0.35, 1)"
const RISE = "cubic-bezier(0.55, -0.3, 0.25, 1)"
const SPRING = "cubic-bezier(0.3, 1.2, 0.4, 1)"

const networkLayouts = css`
    --side: 1.125rem;
    --photo-radius: 1rem;
    --button-width: 2.875rem;
    --button-height: var(--button-width);
    --button-y: calc(var(--footer) / 2);

    &[data-network="twitter"] {
        --index: 0;
        --width: 40rem;
        --header: 6.75rem;
        --footer: 4rem;
        --icon: 1.5rem;
        --button-x: calc(
            var(--width) - var(--side) + (var(--button-width) - var(--icon)) / 2 - 2.5 * var(--button-width)
        );

        ${NARROW} {
            --width: 18.5rem;
            --ratio: calc(9 / 16);
            --icon: 1.25rem;
            --button-width: 2.25rem;
        }
    }

    &[data-network="instagram"] {
        --index: 1;
        --width: 25.75rem;
        --header: 3.75rem;
        --footer: 4rem;
        --side: 0rem;
        --photo-radius: 0rem;
        --icon: 1.75rem;
        --gap: 1.125rem;
        --button-x: calc(1.375rem + 3.5 * var(--icon) + 3 * var(--gap));

        ${NARROW} {
            --width: 18rem;
            --ratio: calc(5 / 4);
            --icon: 1.5rem;
            --gap: 1rem;
            --button-width: 2.5rem;
        }
    }

    &[data-network="tiktok"] {
        --index: 2;
        --width: 18.875rem;
        --header: 0rem;
        --footer: 0rem;
        --side: 0rem;
        --photo-radius: 0rem;
        --icon: 2.125rem;
        --button-width: 3.25rem;
        --button-x: calc(var(--width) - 2.375rem);
        --button-y: 6.25rem;

        ${NARROW} {
            --width: 17.75rem;
            --ratio: calc(16 / 9);
        }
    }

    &[data-network="reddit"] {
        --index: 3;
        --width: 32.25rem;
        --header: 6.75rem;
        --footer: 4.25rem;
        --icon: 1.375rem;
        --gap: 0.5rem;
        --button-width: 4rem;
        --button-height: 2.625rem;
        --button-x: 22rem;

        ${NARROW} {
            --width: 18.5rem;
            --ratio: calc(3 / 4);
            --header: 5.75rem;
            --icon: 1.125rem;
            --gap: 0.375rem;
            --button-width: 2.75rem;
            --button-height: 2.125rem;
            --button-x: calc(var(--width) - var(--side) - var(--button-width) / 2);
        }
    }

    --height: 33.5rem;

    ${NARROW} {
        --height: calc((var(--width) - 2 * var(--side)) * var(--ratio) + var(--header) + var(--footer));
    }
`

export const Showcase = styled.div<{ $letter: { x: number; y: number } }>`
    ${networkLayouts}
    --letter-x: ${({ $letter }) => $letter.x}px;
    --letter-y: ${({ $letter }) => $letter.y}px;
    --zoom: 1;
    --baseline: 9rem;
    --shift: calc(var(--baseline) - var(--height) / 2);
    --spot-x: calc(var(--button-x) - var(--width) / 2);
    --spot-y: calc(var(--height) / 2 - var(--button-y) + var(--shift));

    ${SIDE_BY_SIDE} {
        --lift: clamp(0rem, var(--navbar-height) + 47.25rem - 100svh, 8rem);
        --baseline: calc(14.25rem - var(--lift));
    }

    ${NARROW} {
        --zoom: 1.3333;
        --baseline: 13.75rem;
    }

    &[data-open="true"] ~ :not([data-extension-stores]) {
        opacity: 0;
        pointer-events: none;
        transition: opacity 0.35s;
    }

    @media (prefers-reduced-motion: reduce) {
        &,
        *,
        *::before,
        *::after {
            transition: none !important;
            animation: none !important;
        }
    }
`

const OPEN = `${Showcase}[data-open="true"] &`

export const Slogan = styled.h1`
    position: relative;
    z-index: 1;
    --slogan-hole: 0rem;
    mask-image: radial-gradient(
        circle at calc(50% + var(--letter-x)) calc(50% + var(--letter-y)),
        transparent calc(var(--slogan-hole) - 10rem),
        black var(--slogan-hole)
    );
    transition: --slogan-hole 0.8s 0.3s linear;

    ${OPEN} {
        --slogan-hole: 50rem;
        transition: --slogan-hole 0.65s linear;
    }
`

export const Stage = styled.div`
    position: absolute;
    inset: 0;
    zoom: var(--zoom);
`

export const Frame = styled.div`
    position: absolute;
    top: 50%;
    left: 50%;
    width: 100%;
    height: 100%;
    overflow: hidden;
    border-radius: calc(1.5rem / var(--zoom));
    background-color: var(--base-dark);
    color: var(--foreground);
    translate: -50% -50%;
    transition:
        width 0.9s ${GLIDE},
        height 0.9s ${GLIDE},
        translate 0.9s ${GLIDE};

    ${OPEN} {
        width: var(--width);
        height: var(--height);
        translate: -50% calc(-50% + var(--shift));
        transition:
            width 0.85s 0.1s ${SPRING},
            height 0.85s 0.1s ${SPRING},
            translate 0.85s 0.1s ${SPRING};
    }
`

export const Photo = styled.div`
    position: absolute;
    inset: 0;
    isolation: isolate;
    overflow: hidden;
    opacity: 0;
    transition:
        inset 0.9s ${GLIDE},
        border-radius 0.9s ${GLIDE},
        opacity 0.35s;

    ${OPEN} {
        inset: var(--header) var(--side) var(--footer);
        border-radius: var(--photo-radius);
        opacity: 1;
        transition:
            inset 0.85s 0.1s ${SPRING},
            border-radius 0.85s 0.1s ${SPRING},
            opacity 0.5s 0.35s;
    }

    video {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: cover;
        object-position: top;
        opacity: 0;
        transition: opacity 0s 0.6s;

        &[data-active="true"] {
            z-index: 1;
            opacity: 1;
            transition: opacity 0.4s 0.1s;
        }
    }
`

export const Post = styled.div`
    ${networkLayouts}
    position: absolute;
    top: 50%;
    left: 50%;
    width: var(--width);
    height: var(--height);
    translate: -50% -50%;
    opacity: 0;
    transition: opacity 0.18s;

    ${OPEN}[data-active="true"] {
        opacity: 1;
        transition: opacity 0.3s 0.45s;
    }

    header {
        display: flex;
        align-items: center;
        gap: 0.625rem;
        padding: 0.75rem 1.125rem;

        img {
            width: 2.75rem;
            height: 2.75rem;
            object-fit: cover;
            border-radius: 50%;
        }
    }

    .author {
        display: flex;
        flex: 1;
        flex-direction: column;
        font-size: 1rem;
        line-height: 1.25;
    }

    .handle {
        font-size: 0.875rem;
        opacity: 0.65;
    }

    .logo {
        width: 2.5rem;
        height: 2.5rem;
    }

    .caption {
        padding-inline: 1.125rem;
        font-size: 1.1875rem;
        line-height: 1.2;
        white-space: nowrap;

        ${NARROW} {
            font-size: 1.0625rem;
        }
    }

    footer {
        position: absolute;
        inset: auto 0 0;
        display: flex;
        justify-content: space-between;
        height: var(--footer);
        padding-inline: var(--side);
    }

    .group,
    .action {
        display: flex;
        align-items: center;
    }

    .action {
        gap: 0.375rem;
        font-size: 0.9375rem;
        font-weight: 500;

        svg {
            flex: none;
            width: var(--icon);
            height: var(--icon);
        }
    }

    &[data-network="twitter"] {
        .action {
            color: color-mix(in srgb, var(--foreground) 60%, transparent);

            ${NARROW} {
                gap: 0.25rem;
                font-size: 0.8125rem;
            }
        }

        .group:first-child {
            width: calc(var(--button-x) - var(--button-width) / 2 - var(--side));

            .action {
                flex: 1;
            }
        }

        .group:last-child {
            margin-right: calc((var(--icon) - var(--button-width)) / 2);

            .action {
                justify-content: center;
                width: var(--button-width);
            }
        }
    }

    &[data-network="twitter"] header img {
        object-position: 40% 0;
    }

    &[data-network="instagram"] {
        header {
            padding: 0.5rem 1rem;
        }

        footer {
            padding-inline: 1rem;
        }

        .group {
            gap: var(--gap);
        }

        header img {
            width: 2.375rem;
            height: 2.375rem;
            object-position: 0 50%;
            box-shadow:
                0 0 0 0.125rem var(--base-dark),
                0 0 0 0.25rem var(--pink-gradient);
        }
    }

    &[data-network="reddit"] {
        header img {
            width: 2rem;
            height: 2rem;
            object-position: 55% 0;
        }

        .caption {
            font-size: 1.625rem;
            font-weight: 700;
            letter-spacing: -0.02em;

            ${NARROW} {
                font-size: 1.0625rem;
            }
        }

        .group {
            gap: var(--gap);
            width: calc(var(--button-x) - var(--button-width) / 2 - var(--side) - var(--gap));
        }

        .action {
            flex: auto;
            justify-content: center;
            height: var(--button-height);
            border-radius: var(--button-height);
            background-color: var(--dracula-base);

            ${NARROW} {
                gap: 0.25rem;
                font-size: 0.8125rem;
            }
        }
    }

    &[data-network="tiktok"] {
        display: flex;
        flex-direction: column;
        justify-content: flex-end;
        padding-bottom: 1.5rem;
        background-image: linear-gradient(
            color-mix(in srgb, var(--base-dark) 45%, transparent),
            transparent 22%,
            transparent 62%,
            color-mix(in srgb, var(--base-dark) 80%, transparent)
        );

        header img {
            position: absolute;
            right: 1rem;
            bottom: 25.75rem;
            object-position: 0 36%;
            box-shadow: 0 0 0 0.125rem var(--foreground);
        }

        .logo {
            position: absolute;
            top: 1.125rem;
            left: 1.125rem;
        }

        footer {
            inset: auto 0 calc(var(--button-y) + var(--button-height) / 2 + 0.75rem) auto;
            width: 4.75rem;
            height: auto;
        }

        .group {
            flex: 1;
            flex-direction: column;
            gap: 0.875rem;
        }

        .action {
            flex-direction: column;
            gap: 0.125rem;
            font-size: 0.8125rem;
            font-weight: 700;
            line-height: 1.25;
        }
    }
`

const press = keyframes`
    from {
        animation-timing-function: ease-out;
    }
    35% {
        scale: 0.8;
        animation-timing-function: ${SPRING};
    }
`

const spread = keyframes`
    from {
        opacity: 1;
    }
    to {
        opacity: 0;
        scale: 1.8;
    }
`

export const ImportSpot = styled.div`
    position: absolute;
    z-index: 2;
    top: 50%;
    left: 50%;
    width: 3.5rem;
    height: 3.5rem;
    pointer-events: none;
    opacity: 0;
    translate: calc(-50% + var(--letter-x) / var(--zoom)) -50%;
    transform: translateY(calc(var(--letter-y) / var(--zoom)));
    transition:
        translate 0.95s ${GLIDE},
        transform 0.95s ${GLIDE},
        opacity 0.2s 0.85s;

    ${OPEN} {
        opacity: 1;
        translate: calc(-50% + var(--spot-x)) -50%;
        transform: translateY(var(--spot-y));
        transition:
            translate 0.95s 0.1s ${GLIDE},
            transform 0.95s 0.1s ${RISE},
            opacity 0.15s;
    }
`

export const ImportButton = styled.div`
    position: absolute;
    top: 50%;
    left: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 3.5rem;
    height: 3.5rem;
    border-radius: 3.5rem;
    translate: -50% -50%;
    color: color-mix(in srgb, var(--pink-gradient), var(--purple-gradient));
    scale: calc(1.25 / var(--zoom));
    transition:
        width 0.95s ${GLIDE},
        height 0.95s ${GLIDE},
        scale 0.95s ${GLIDE},
        color 0.6s 0.3s,
        background-color 0.4s;

    ${OPEN} {
        width: var(--button-width);
        height: var(--button-height);
        background-color: color-mix(in srgb, var(--extension-purple) 25%, var(--base-dark));
        color: var(--extension-purple);
        scale: 1;
        transition:
            width 0.95s 0.1s ${GLIDE},
            height 0.95s 0.1s ${GLIDE},
            scale 0.95s 0.1s ${GLIDE},
            color 0.5s 0.1s,
            background-color 0.5s 0.35s;
    }

    svg {
        flex: none;
        width: 2.03rem;
        height: 2.03rem;
        overflow: visible;
        fill: currentColor;
        transition:
            width 0.95s ${GLIDE},
            height 0.95s ${GLIDE};

        ${OPEN} {
            width: calc(var(--icon) * 1.125);
            height: calc(var(--icon) * 1.125);
            transition-delay: 0.1s;
        }
    }

    &::after {
        content: "";
        position: absolute;
        inset: 0;
        border-radius: inherit;
        box-shadow: 0 0 0 0.25rem var(--extension-purple);
        opacity: 0;
    }

    &[data-pressing="true"] {
        animation: ${press} 0.4s;

        &::after {
            animation: ${spread} 0.7s ease-out;
        }
    }
`

export const Copied = styled.p`
    position: absolute;
    bottom: calc(100% + 0.5rem);
    left: 50%;
    padding: 0.5rem 0.875rem;
    border-radius: 0.75rem;
    background-color: var(--foreground);
    color: var(--base-dark);
    font-size: 0.9375rem;
    font-weight: 700;
    line-height: 1.2;
    white-space: nowrap;
    opacity: 0;
    scale: 0.6;
    translate: -50% 0.75rem;
    transition:
        opacity 0.2s,
        scale 0.2s,
        translate 0.2s;

    &[data-shown="true"] {
        opacity: 1;
        scale: 1;
        translate: -50% 0;
        transition:
            opacity 0.2s 0.2s,
            scale 0.4s 0.2s ${SPRING},
            translate 0.4s 0.2s ${SPRING};
    }

    ${Showcase}[data-network="tiktok"] & {
        right: calc(100% + 0.5rem);
        bottom: 50%;
        left: auto;
        translate: 0 50%;
    }

    ${NARROW} {
        ${Showcase}[data-network="reddit"] & {
            right: 0;
            left: auto;
            translate: 0 0;
        }
    }
`

export const Cursor = styled.div`
    position: absolute;
    z-index: 3;
    top: 50%;
    left: 50%;
    width: 0;
    height: 0;
    pointer-events: none;
    translate: calc(var(--spot-x) + 0.6875rem) calc(var(--spot-y) + 0.625rem);
    transition:
        opacity 0.25s,
        translate 0.6s 0.55s ${GLIDE};

    &[data-state="hidden"] {
        opacity: 0;
        translate: 16rem 14rem;

        ${NARROW} {
            translate: 5rem 16rem;
        }
    }

    svg {
        position: absolute;
        overflow: visible;
        fill: var(--foreground);
        stroke: var(--base-dark);
        stroke-width: 40;
        stroke-linejoin: round;
        paint-order: stroke;
    }

    .arrow {
        top: -0.125rem;
        width: 1.3125rem;
        height: 2.125rem;
    }

    .hand {
        left: -0.9375rem;
        width: 2.375rem;
        height: 2.375rem;
    }

    &[data-state="hand"] .arrow,
    &:not([data-state="hand"]) .hand {
        visibility: hidden;
    }

    &[data-pressing="true"] {
        animation: ${press} 0.4s;
    }
`

export const Dock = styled.div`
    position: absolute;
    z-index: 2;
    top: calc(50% + var(--baseline) + 0.75rem);
    left: 50%;
    display: flex;
    align-items: center;
    gap: 1.125rem;
    padding: 0.5rem;
    border-radius: 1.25rem;
    background-color: var(--base-dark);
    opacity: 0;
    pointer-events: none;
    translate: -50% 1.25rem;
    transition:
        opacity 0.3s,
        translate 0.3s;

    ${NARROW} {
        flex-direction: column;
        gap: 0.25rem;
        padding: 0.375rem;
    }

    ${OPEN} {
        opacity: 1;
        pointer-events: auto;
        translate: -50% 0;
        transition:
            opacity 0.4s 0.55s,
            translate 0.6s 0.55s ${SPRING};
    }

    .logos {
        position: relative;
        display: flex;

        ${NARROW} {
            align-self: stretch;
        }

        &::before {
            content: "";
            position: absolute;
            inset: 0 auto 0 0;
            width: 25%;
            border-radius: 0.75rem;
            background-color: var(--foreground);
            translate: calc(var(--index) * 100%);
            transition: translate 0.85s 0.1s ${SPRING};
        }
    }

    span {
        position: relative;
        display: flex;
        align-items: center;
        justify-content: center;
        width: 2.875rem;
        height: 2.875rem;
        color: var(--foreground);
        font-size: 1.4375rem;
        transition: color 0.3s 0.2s;

        &[data-active="true"] {
            color: var(--base-dark);
        }

        ${NARROW} {
            flex: 1;
            height: 2.25rem;
            font-size: 1.1875rem;
        }
    }

    .install,
    .stores {
        display: flex;
        align-items: center;
    }

    .install {
        height: 3.25rem;
        border-radius: 0.875rem;
        background-color: color-mix(in srgb, var(--extension-purple) 88%, var(--base-dark));

        ${NARROW} {
            height: 2.875rem;
        }
    }

    .stores {
        height: 100%;
        padding-right: 0.375rem;

        &::before {
            content: "";
            width: 0.0625rem;
            height: 1.625rem;
            background-color: color-mix(in srgb, var(--foreground) 45%, transparent);
        }

        a {
            padding-inline: 0.625rem;
            font-size: 1.5rem;

            &:first-child {
                padding-left: 0.875rem;
            }
        }
    }

    a {
        display: flex;
        align-items: center;
        height: 100%;
        padding-inline: 1.5rem 1.125rem;
        border-radius: 0.875rem;
        color: var(--foreground);
        font-size: 1.0625rem;
        font-weight: 700;
        white-space: nowrap;
        text-decoration: none;
        transition: background-color 0.2s;

        &:hover {
            background-color: color-mix(in srgb, var(--foreground) 16%, transparent);
        }

        &:active {
            background-color: color-mix(in srgb, var(--foreground) 28%, transparent);
        }

        &:focus-visible {
            outline: 0.15rem solid var(--foreground);
            outline-offset: -0.25rem;
        }

        ${NARROW} {
            padding-inline: 1rem 0.75rem;
            font-size: 0.9375rem;
        }
    }
`

const appear = keyframes`
    from {
        opacity: 0;
    }
`

export const Stores = styled.div`
    position: absolute;
    top: calc(100% + 9.5rem);
    left: 50%;
    display: flex;
    gap: 0.75rem;
    translate: -50% 0;
    animation: ${appear} 0.4s;

    ${MEDIUM} {
        top: calc(100% + 15.5rem);
    }

    ${NARROW} {
        top: calc(100% + 22rem);
        flex-direction: column;
        width: 100%;
    }

    a {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 0.625rem;
        height: 3.25rem;
        padding-inline: 1.25rem;
        border-radius: var(--border-radius-l);
        background-color: var(--base-dark);
        color: var(--foreground);
        font-size: 1.0625rem;
        font-weight: 600;
        white-space: nowrap;
        text-decoration: none;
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

        ${NARROW} {
            height: 4rem;
            font-size: 1.25rem;
        }
    }

    svg {
        width: 1.375rem;
        height: 1.375rem;
    }

    @media (prefers-reduced-motion: reduce) {
        &,
        a {
            transition: none;
            animation: none;
        }
    }
`
