import styled, { keyframes } from "styled-components"

const slide = keyframes`
    to { transform: translateX(calc(-100% - var(--review-gap))); }
`

export const Group = styled.div<{ $isReversed: boolean; $seconds: number }>`
    display: flex;
    flex: none;
    justify-content: space-around;
    gap: var(--review-gap);
    min-width: 100%;
    animation: ${slide} ${({ $seconds }) => $seconds}s linear infinite
        ${({ $isReversed }) => ($isReversed ? "reverse" : "normal")};

    @media (prefers-reduced-motion: reduce) {
        animation: none;

        &[aria-hidden] {
            display: none;
        }
    }
`

export const Row = styled.div`
    --review-gap: 0.75rem;
    display: flex;
    gap: var(--review-gap);
    width: 100%;
    overflow: hidden;
    mask-image: linear-gradient(
        to right,
        transparent,
        var(--foreground) 4rem,
        var(--foreground) calc(100% - 4rem),
        transparent
    );

    &:hover ${Group}, &:focus-within ${Group} {
        animation-play-state: paused;
    }

    @media (max-width: 39rem) {
        mask-image: none;
    }

    @media (prefers-reduced-motion: reduce) {
        overflow-x: auto;
        mask-image: none;
    }
`
