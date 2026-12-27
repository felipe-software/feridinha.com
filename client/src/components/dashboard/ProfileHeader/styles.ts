import styled, { keyframes } from "styled-components"

const dangle = keyframes`
    0%, 100% { transform: translateX(1.4%) rotate(7deg); }
    25% { transform: translateX(1.4%) rotate(11.5deg); }
    50% { transform: translateX(1.4%) rotate(4.5deg); }
    75% { transform: translateX(1.4%) rotate(8.5deg); }
`

export const Header = styled.header`
    display: flex;
    flex-direction: column;
    width: 100%;

    .cover {
        height: 15.5rem;
        background: url("/gg/cover.webp") 0 0 / cover;
    }

    .cover-gold {
        height: 100%;
        background: url("/gg/cover-gg.webp") 0 0 / cover;
    }

    .cover-gold,
    canvas {
        clip-path: inset(0 100% 0 0);
        transition: clip-path 0.95s 0.42s ease-in-out;
    }

    &[data-gold="true"] .cover-gold,
    &[data-gold="true"] canvas {
        clip-path: inset(0);
    }

    .torn-note {
        position: absolute;
        inset: 12.5% 3.125%;
        transform: translate(-1.9%, -3.3%) scale(0.945);
        transition: transform 0.42s ease-in-out;
    }

    .torn-note img {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        transform-origin: 57.2% 70.7%;
        filter: drop-shadow(0 0.5rem 0.5rem var(--shadow));
        transition: transform 0.42s ease-in-out;
    }

    .torn-left {
        transform: translateX(-0.5%) rotate(-2.2deg);
    }

    .torn-right {
        transform: translateX(1.4%) rotate(7deg);
    }

    &[data-gold="false"] .note:hover .torn-right {
        animation: ${dangle} 1.1s ease-in-out;
    }

    &[data-gold="true"] .torn-note {
        visibility: hidden;
        transform: none;
        transition:
            transform 0.42s ease-in-out,
            visibility 0s 1.37s;
    }

    &[data-gold="true"] .torn-note img {
        transform: none;
    }

    &[data-gold="true"] .limit {
        color: var(--gold-light);
        font-weight: 600;
    }

    @media (max-width: 45rem) {
        .cover {
            height: 14rem;
        }

        .cover,
        .cover-gold {
            background-position: 100% 0;
        }
    }

    @media (prefers-reduced-motion: reduce) {
        &,
        & * {
            animation: none !important;
            transition: none !important;
        }
    }
`

export const Hero = styled.div`
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 2rem;
    width: 100%;
    max-width: 104rem;
    margin-inline: auto;
    padding-inline: 2rem;

    @media (max-width: 45rem) {
        flex-direction: column-reverse;
        align-items: stretch;
        gap: 1.5rem;
        padding-inline: 1rem;
    }
`

export const Identity = styled.div`
    display: flex;
    align-items: flex-start;
    gap: 1.25rem;
    min-width: 0;
    margin-top: -4rem;

    .name {
        padding-top: 4.5rem;
    }

    .photo {
        position: relative;
        flex: none;
        width: 8.5rem;
        height: 8.5rem;
        border-radius: 1.5rem;
        box-shadow: 0 0 0 0.375rem var(--base);
    }

    .photo > img {
        display: block;
        width: 100%;
        height: 100%;
        object-fit: cover;
        border-radius: inherit;
    }

    h1 {
        font-size: 2rem;
        letter-spacing: -0.03em;
        line-height: 1.15;
        overflow-wrap: anywhere;
    }

    p {
        margin-top: 0.25rem;
        color: var(--foreground-muted);
        line-height: 1.4;
    }

    @media (max-width: 45rem) {
        align-items: center;
        margin-top: 0;

        .photo {
            width: 6rem;
            height: 6rem;
            border-radius: 1.25rem;
            box-shadow: none;
        }

        .name {
            padding-top: 0;
        }
    }
`

export const Card = styled.section`
    display: flex;
    flex-direction: column;
    flex: none;
    width: 30rem;
    margin-top: -14.875rem;

    .note {
        position: relative;
        aspect-ratio: 352 / 206;
        cursor: pointer;
    }

    canvas {
        position: relative;
        display: block;
        width: 100%;
        height: 100%;
        filter: drop-shadow(0 0.75rem 0.75rem var(--shadow));
    }

    .status {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 1rem;
        padding-inline: 1rem;
    }

    h2 {
        font-size: 1.25rem;
        letter-spacing: -0.02em;
        line-height: 1.25;
        text-wrap: balance;
    }

    p {
        color: var(--foreground-muted);
        line-height: 1.4;
    }

    button {
        flex: none;
        font-weight: 700;
    }

    @media (max-width: 45rem) {
        align-self: center;
        width: 100%;
        max-width: 34rem;
        margin-top: -13.5rem;

        .status {
            margin-top: 0.5rem;
            padding-inline: 0;
        }
    }
`
