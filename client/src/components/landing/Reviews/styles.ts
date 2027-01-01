import styled from "styled-components"
import { motion } from "motion/react"

export const Container = styled(motion.div)`
    position: relative;
    display: flex;
    flex-direction: column;
    justify-content: space-evenly;
    align-items: center;
    min-height: fit-content;
    width: 100%;
    gap: 2rem;
    padding: 4rem 0;
    h2 {
        display: flex;
        gap: 0.4ch;
        justify-content: center;
        align-items: center;
        margin: 0;
        color: var(--foreground);
        font-size: 3rem;
        user-select: none;
        span {
            font-family: "Material Symbols Rounded";
            font-variation-settings: "FILL" 1, "wght" 400, "GRAD" 0, "opsz" 48;
            transform: translateY(0.075ch);
            color: #50fa7b;
        }
    }

    .review-button {
        position: absolute;
        top: -1rem;
        right: 1rem;
        /* background-color: #50fa7b; */
        border: none;
        /* padding: .75rem 1rem; */
        /* border-radius: .5rem; */

        span {
            font-size: 1.25rem;
            font-variation-settings: "FILL" 0, "wght" 500, "GRAD" 0, "opsz" 20;
        }

        /* &:hover {
            background-color: #32ac50;
            transform: scale(1.05);
        }

        &:active {
            transform: scale(0.9);
        } */
    }
`

export const Rows = styled.div`
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    width: 100%;

    @media (max-width: 39rem) {
        width: 100vw;
    }
`
