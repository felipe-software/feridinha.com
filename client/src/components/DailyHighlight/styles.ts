import { Button } from "@/components/Button"
import { LikeArea } from "@/components/DailyHighlight/LikeButton/styles"
import { Photo, Showcase, Slogan } from "@/components/landing/FeaturesBox/ExtensionDemo/styles"
import Tooltip from "@/components/Tooltip"
import { ModalBase } from "@/components/ViewFileModal"
import styled, { keyframes } from "styled-components"

const NARROW = "@media (max-width: 39rem)"
export const MIN_RATIO = 1.406
const SPRING = "cubic-bezier(0.3, 1.2, 0.4, 1)"
const HIGHLIGHT_PURPLE = "color-mix(in srgb, var(--extension-purple) 88%, var(--base-dark))"
const MUTED = "color-mix(in srgb, var(--foreground) 66%, var(--base))"

const appear = keyframes`
    from {
        opacity: 0;
    }
`

export const HighlightShowcase = styled(Showcase)<{ $ratio: number; $hasExtras: boolean }>`
    --peek: ${({ $hasExtras }) => ($hasExtras ? "5.5rem" : "2rem")};
    --header: 4.75rem;
    --footer: 4.5rem;
    --side: 1rem;
    --photo-radius: 1rem;
    --height: 30rem;
    --width: min(calc(20.75rem * ${({ $ratio }) => Math.max($ratio, MIN_RATIO)} + var(--peek)), 35rem);

    ${Slogan} {
        pointer-events: none;
    }

    ${NARROW} {
        --height: 24.5rem;
        --peek: 4.25rem;
        --width: ${({ $hasExtras }) => ($hasExtras ? "min(21rem, calc((100vw - 2rem) / var(--zoom)))" : "18.5rem")};
    }
`

const heartbeat = keyframes`
    18% { scale: 1.06; }
    36% { scale: 0.99; }
    54% { scale: 1.035; }
`

export const Fitted = styled.div<{ $isNarrow: boolean }>`
    position: absolute;
    inset: 0;
    animation: ${appear} 0.4s;

    && > * {
        position: absolute;
        inset: 0;
        border-radius: 0;
        background: none;
    }

    && .preview {
        position: static;
        width: 100%;
        height: 100%;
        object-fit: ${({ $isNarrow }) => ($isNarrow ? "contain" : "cover")};
        object-position: center;
        opacity: 1;
    }
`

export const Backdrop = styled.div`
    filter: blur(1.5rem) brightness(0.55);
    scale: 1.2;

    && > * {
        height: 100%;
    }

    ${Fitted} && .preview {
        object-fit: cover;
    }
`

export const HighlightPhoto = styled(Photo)`
    &:has(~ ${LikeArea}[data-animation="like"]) ${Fitted} > :not(${Backdrop}) {
        animation: ${heartbeat} 0.7s 0.1s ease-in-out;
    }
`

export const Heading = styled.div`
    position: absolute;
    inset: 1rem 1.25rem auto;
    opacity: 0;
    transition: opacity 0.3s;

    ${Showcase}[data-open="true"] & {
        opacity: 1;
        transition-delay: 0.45s;
    }

    h2 {
        font-size: 1.5rem;
        line-height: 1.15;
        letter-spacing: -0.02em;
        white-space: nowrap;

        ${NARROW} {
            font-size: 1.3125rem;
        }
    }

    p {
        overflow: hidden;
        color: ${MUTED};
        font-size: 0.9375rem;
        line-height: 1.4;
        text-overflow: ellipsis;
        white-space: nowrap;
    }
`

export const Tabs = styled.div<{ $index: number }>`
    position: absolute;
    z-index: 2;
    bottom: calc(50% - var(--baseline) + var(--height) + 0.75rem);
    left: 50%;
    display: flex;
    padding: 0.375rem;
    border-radius: 1.125rem;
    background-color: var(--base-dark);
    translate: -50%;
    animation: ${appear} 0.4s 0.55s backwards;

    &::before {
        content: "";
        position: absolute;
        inset: 0.375rem auto 0.375rem 0.375rem;
        width: 6.75rem;
        border-radius: 0.75rem;
        background-color: var(--foreground);
        translate: ${({ $index }) => $index * 100}%;
        transition: translate 0.5s ${SPRING};
    }

    button {
        position: relative;
        width: 6.75rem;
        height: 2.75rem;
        border: none;
        border-radius: 0.75rem;
        background: none;
        color: var(--foreground);
        font-size: 1.0625rem;
        font-weight: 700;
        text-align: center;
        cursor: pointer;
        transition: color 0.2s 0.1s;

        &[aria-pressed="true"] {
            color: var(--base-dark);
        }

        &:focus-visible {
            outline: 0.15rem solid var(--purple-gradient);
        }
    }
`

export const Footnote = styled.p`
    position: absolute;
    top: calc(50% + var(--baseline) + 1rem);
    left: 50%;
    color: ${MUTED};
    font-size: 0.875rem;
    white-space: nowrap;
    translate: -50%;
    animation: ${appear} 0.4s 0.55s backwards;
`

export const LinkButton = styled.button`
    border: none;
    background: none;
    color: var(--dracula-cyan);
    font-size: inherit;
    font-weight: 600;
    text-decoration: underline;
    text-underline-offset: 0.2em;
    cursor: pointer;

    &:hover {
        text-decoration-thickness: 0.125rem;
    }

    &:focus-visible {
        outline: 0.15rem solid var(--foreground);
        outline-offset: 0.125rem;
    }
`

export const StarButton = styled(Button)`
    && {
        padding: 0.5rem;
        background-color: ${HIGHLIGHT_PURPLE};

        &:focus-visible {
            outline: 0.15rem solid var(--foreground);
            outline-offset: 0.125rem;
        }

        &:disabled {
            background-color: var(--dracula-base);
            color: var(--dracula-yellow);
            pointer-events: none;

            svg {
                fill: currentColor;
            }
        }
    }
`

export const Balloon = styled(Tooltip)`
    && {
        --background: ${HIGHLIGHT_PURPLE};
        border: none;
        border-radius: 1.125rem;
        color: var(--foreground);
        font-size: 1.125rem;
        box-shadow: 0 0.75rem 1.5rem color-mix(in srgb, var(--base-dark) 60%, transparent);

        .tippy-arrow {
            color: var(--background);
        }

        .tippy-content {
            padding: 0 !important;

            [role="status"] {
                display: block;
                padding: 1rem 1.25rem;
            }
        }

        &[data-reference-hidden] {
            visibility: hidden;
        }
    }
`

export const Offer = styled.div`
    display: flex;
    align-items: center;

    && button {
        color: inherit;
        transition: opacity 0.2s;

        &:hover,
        &:active {
            opacity: 0.85;
            transform: none;
        }

        &:focus-visible {
            outline: 0.15rem solid var(--foreground);
        }
    }

    && .share {
        gap: 0.75rem;
        padding: 0.75rem 0 0.75rem 0.875rem;
        text-align: left;

        img {
            width: 3.75rem;
        }

        span {
            max-width: 13rem;
            font-size: 1.125rem;
            font-weight: 700;
            line-height: 1.2;
            letter-spacing: -0.02em;
            text-wrap: balance;
        }
    }

    && .close {
        padding: 0.75rem;
    }
`

export const Preview = styled.section`
    padding: 0.875rem;
    border-radius: 1.25rem;
    background-color: var(--base);

    h2 {
        padding-inline: 0.25rem;
        font-size: 1.25rem;
        line-height: 1.2;
        letter-spacing: -0.02em;
    }

    p {
        overflow: hidden;
        padding: 0 0.25rem 0.625rem;
        color: ${MUTED};
        font-size: 0.875rem;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    div:has(> ${Fitted}) {
        position: relative;
        isolation: isolate;
        overflow: hidden;
        height: 13.5rem;
        border-radius: 0.875rem;
    }
`

export const ModalContainer = styled(ModalBase)`
    max-width: 28rem;
    max-height: calc(100dvh - 2rem);
    gap: 1.5rem;
    padding: 1.75rem;
    color: var(--foreground);

    header {
        display: flex;
        flex-direction: column;
        gap: 0.375rem;
        padding-right: 2.5rem;

        p {
            color: ${MUTED};
            font-size: 0.9375rem;
            line-height: 1.4;
        }
    }

    && h1 {
        font-size: 1.625rem;
        letter-spacing: -0.03em;
        text-align: left;
    }

    form {
        display: flex;
        flex-direction: column;
        gap: 1.25rem;
    }

    .close {
        position: absolute;
        top: 1.25rem;
        right: 1.25rem;
        display: flex;
        padding: 0.625rem;
        border: none;
        border-radius: 0.75rem;
        background: none;
        color: inherit;
        cursor: pointer;

        svg {
            width: 1.25rem;
            height: 1.25rem;
        }

        &:hover {
            background-color: var(--dracula-base);
        }

        &:focus-visible {
            outline: 0.15rem solid var(--foreground);
        }
    }
`

export const Steps = styled.ol`
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
    list-style: none;

    li {
        display: flex;
        align-items: center;
        gap: 1.125rem;
    }

    h2 {
        font-size: 1.0625rem;
        line-height: 1.3;
    }

    p {
        color: ${MUTED};
        font-size: 0.9375rem;
        line-height: 1.4;
    }
`

export const Art = styled.div`
    position: relative;
    display: flex;
    flex: none;
    align-items: center;
    justify-content: center;
    gap: 0.375rem;
    width: 7rem;
    height: 5.25rem;
    overflow: hidden;
    border-radius: 0.875rem;
    background-color: var(--base);

    img,
    video {
        width: 2.5rem;
        height: 2.5rem;
        object-fit: cover;
        border-radius: 0.5rem;
    }

    &.upload::before {
        content: "";
        position: absolute;
        inset: 0.5rem;
        border: 0.1875rem dashed color-mix(in srgb, var(--purple-gradient) 55%, var(--base));
        border-radius: 0.5rem;
    }

    .star {
        display: flex;
        padding: 0.75rem;
        border-radius: 0.625rem;
        background-color: ${HIGHLIGHT_PURPLE};
        font-size: 1.25rem;
    }

    &.picks {
        img {
            width: 1.75rem;
            filter: brightness(0.5);

            &:nth-child(2) {
                width: 2.375rem;
                height: 3.375rem;
                filter: none;
            }
        }

        svg {
            position: absolute;
            top: 52%;
            left: 52%;
            width: 1.75rem;
            height: 1.75rem;
            overflow: visible;
            stroke: var(--base-dark);
            stroke-width: 48;
            stroke-linejoin: round;
            paint-order: stroke;
        }
    }
`

export const CreditField = styled.label`
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    font-size: 0.9375rem;
    font-weight: 600;

    span {
        display: flex;
        justify-content: space-between;
    }

    small {
        color: ${MUTED};
        font-size: 0.875rem;
        font-weight: 400;
    }

    input {
        height: 3rem;
        padding-inline: 0.875rem;
        border: none;
        border-radius: 0.75rem;
        outline: none;
        background-color: var(--dracula-base);
        color: var(--foreground);
        font-size: 1rem;

        &:focus-visible {
            box-shadow: inset 0 0 0 0.125rem var(--purple-gradient);
        }
    }
`

export const CheckboxField = styled.label`
    display: flex;
    align-items: center;
    align-self: flex-start;
    gap: 0.625rem;
    padding-block: 0.375rem;
    font-size: 0.9375rem;
    font-weight: 600;
    cursor: pointer;

    input {
        width: 1.25rem;
        height: 1.25rem;
        accent-color: ${HIGHLIGHT_PURPLE};
        cursor: pointer;

        &:focus-visible {
            outline: 0.15rem solid var(--foreground);
            outline-offset: 0.125rem;
        }
    }
`

export const PrimaryButton = styled(Button)`
    && {
        flex: none;
        justify-content: center;
        height: 3.25rem;
        border-radius: 0.875rem;
        background-color: ${HIGHLIGHT_PURPLE};
        font-size: 1.0625rem;
        font-weight: 700;

        &:focus-visible {
            outline: 0.15rem solid var(--foreground);
            outline-offset: 0.125rem;
        }
    }
`
