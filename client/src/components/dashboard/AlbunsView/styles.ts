import { BaseBox } from "@/components/dashboard/styles"
import styled from "styled-components"

export const AlbunsBox = styled(BaseBox)`
    position: relative;
    display: flex;
    flex-direction: column;
    width: 100%;
    gap: 0.5rem;
    background-color: #111218;
    border-radius: 1rem;
    max-width: 100%;

    padding: 1rem;

    .title-wrapper {
        display: flex;
        align-items: center;
        width: 100%;
        padding: 0 0.5rem;
        gap: 1rem;

        p.title {
            font-size: 1.5rem;
            font-weight: 600;
        }

        > button:first-of-type {
            margin-left: auto;
        }
    }

    .items-container {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 0.625rem;
        width: 100%;

        @media (min-width: 46.875rem) {
            grid-template-columns: repeat(2, minmax(0, 1fr));
        }

        @media (min-width: 56.25rem) {
            grid-template-columns: repeat(3, minmax(0, 1fr));
        }

        @media (min-width: 75rem) {
            grid-template-columns: repeat(4, minmax(0, 1fr));
        }
    }
`
