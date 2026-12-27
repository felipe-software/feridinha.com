import { motion } from "motion/react"
import styled from "styled-components"

export const PageContainer = styled.div`
    width: 100%;
    padding: 1rem 2rem;
    background: #181922;
    color: var(--foreground);

    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    align-items: flex-start;
    gap: 1rem;

    min-height: calc(100vh - var(--navbar-height));
`

export const DashboardContainer = styled.div`
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    width: 100%;
    min-height: calc(100vh - var(--navbar-height));
    background: var(--base);
    color: var(--foreground);

    .content {
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
        width: 100%;
        max-width: 104rem;
        margin-inline: auto;
        padding: 0 2rem 2rem;
    }

    @media (max-width: 45rem) {
        .content {
            padding-inline: 1rem;
        }
    }
`

export const BaseBox = styled(motion.div)``

export const ProfilePicker = styled.div`
    position: absolute;
    inset: 0;
    border-radius: inherit;

    .profile-trigger {
        display: grid;
        place-items: center;
        width: 100%;
        height: 100%;
        border: none;
        border-radius: inherit;
        background: var(--base-dark-overlay);
        color: var(--foreground);
        opacity: 0;
        cursor: pointer;
        transition: opacity 0.15s ease;
    }

    .profile-trigger:hover,
    .profile-trigger:focus-visible,
    .profile-trigger[aria-expanded="true"] {
        opacity: 1;
    }

    .profile-trigger:focus-visible {
        outline: 0.15rem solid var(--foreground);
        outline-offset: 0.1rem;
    }

    @media (hover: none) {
        .profile-trigger {
            place-items: end;
            padding: 0.5rem;
            background: none;
            opacity: 1;
        }

        .profile-trigger svg {
            box-sizing: content-box;
            padding: 0.375rem;
            border-radius: var(--border-radius-m);
            background: var(--base-dark);
        }
    }
`

export const ProfileMenu = styled.div`
    width: min(18rem, calc(100vw - 3rem));
    padding: 0.25rem;
    color: var(--foreground);
    text-align: left;

    > strong {
        display: block;
        font-size: 0.9rem;
    }

    > p {
        margin: 0.2rem 0 0.75rem;
        color: var(--dracula-gray);
        font-size: 0.85rem;
        line-height: 1.45;
    }

    .profile-options {
        display: grid;
        gap: 0.4rem;
    }

    .profile-options button {
        display: grid;
        grid-template-columns: auto minmax(0, 1fr) auto;
        align-items: center;
        gap: 0.65rem;
        width: 100%;
        padding: 0.6rem;
        border: 0;
        border-radius: 0.55rem;
        background: var(--base);
        color: var(--foreground);
        text-align: left;
        cursor: pointer;
    }

    .profile-options button:hover:not(:disabled) {
        background: rgba(255, 255, 255, 0.075);
    }

    .profile-options button:disabled {
        cursor: default;
    }

    .option-avatar {
        position: relative;
        width: 2.25rem;
        height: 2.25rem;
    }

    .option-avatar > img {
        display: block;
        width: 100%;
        height: 100%;
        border-radius: 50%;
        object-fit: cover;
    }

    .provider-icon {
        position: absolute;
        right: -0.15rem;
        bottom: -0.1rem;
        display: grid;
        place-items: center;
        width: 1.1rem;
        height: 1.1rem;
        border-radius: 50%;
        background: var(--base-dark);
    }

    .option-copy {
        display: flex;
        min-width: 0;
        flex-direction: column;
    }

    .provider-name {
        font-size: 0.68rem;
        font-weight: 800;
        text-transform: uppercase;
    }

    .identity-name {
        overflow: hidden;
        font-size: 0.82rem;
        font-weight: 650;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .option-status {
        display: inline-flex;
        align-items: center;
        gap: 0.2rem;
        color: var(--dracula-gray);
        font-size: 0.8rem;
        white-space: nowrap;
    }

`

export const AchievementsList = styled.ul`
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 18rem), 1fr));
    gap: 1.5rem;
    padding-top: 0.5rem;
    list-style: none;
`

export const AccountPanel = styled.div`
    display: flex;
    flex-wrap: wrap;
    align-items: flex-start;
    gap: 2.5rem 4rem;
    max-width: 60rem;
    padding-block: 0.5rem 1.5rem;

    > div {
        flex: 1 1 20rem;
    }
`

export const UploadsBox = styled(BaseBox)`
    display: flex;
    flex-direction: column;
    width: 100%;
    gap: 0.5rem;
    background-color: #111218;
    border-radius: 1rem;

    overflow: auto;
    text-align: center;
    padding: 1rem;

    .items-container {
        display: flex;
        flex-direction: column;
    }

    .title-wrapper {
        
    }

    .upload-item {
        display: flex;
        justify-content: space-between;
    }

    table {
        width: 100%;
        /* border-collapse: collapse; */
        border-spacing: 0;
        /* border-collapse: separate; */
    }

    table thead tr th:last-child {
        pointer-events: none;
    }

    table tbody tr {
        width: 100%;
        color: #f8f8f8f5;
        margin-bottom: 1rem;

        &:hover td {
            color: #f8f8f8;
            background-color: #1f2029d2;
        }

        & > td:first-child {
            border-top-left-radius: 0.5rem;
            border-bottom-left-radius: 0.5rem;
        }

        & > td:last-child {
            border-top-right-radius: 0.5rem;
            border-bottom-right-radius: 0.5rem;
        }
    }

    table td {
        padding: 0.25rem;

        a {
            color: var(--dracula-cyan);
        }
    }

    table tbody tr td:first-child {
        font-weight: 500;
    }

    table tbody tr td:not(:first-child) {
        opacity: 0.75;
    }

    .filename-cell {
    }

    table thead tr th {
        background-color: #1f2029d2;
        padding: 0.5rem;
        transition: 0.2s;

        &:first-child {
            border-top-left-radius: 0.5rem;
            border-bottom-left-radius: 0.5rem;
        }

        &:last-child {
            border-top-right-radius: 0.5rem;
            border-bottom-right-radius: 0.5rem;
        }

        &:hover {
            transition: 0.1s;
            background-color: #2d2f3bd2;
        }
    }

    .pagination-row {
        display: flex;
        gap: 0.5rem;
    }
`

export const PaginationWrapper = styled.div`
    background-color: #2d2f3bd2;
    display: flex;
    justify-content: center;
    width: fit-content;
    align-self: center;
    gap: 0.5rem;
    border-radius: 0.5rem;
    padding: 0.25rem 0.5rem;

    ul {
        align-self: center;
        list-style: none;

        gap: 1rem;

        width: fit-content;

        *,
        & {
            display: flex;
            align-items: center;
            justify-content: center;
        }

        a {
            cursor: pointer;
        }

        *.disabled {
            opacity: 0.5;
            pointer-events: none;
        }
    }
    /* margin-top: 1rem; */
`

export const UploadsGrid = styled.div`
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.625rem;

    @media (min-width: 56.25rem) {
        grid-template-columns: repeat(3, minmax(0, 1fr));
    }

    @media (min-width: 75rem) {
        grid-template-columns: repeat(4, minmax(0, 1fr));
    }

    @media (min-width: 100rem) {
        grid-template-columns: repeat(5, minmax(0, 1fr));
    }
`

export const MansoryContainer = styled.div`
    position: relative;
    display: flex;
    justify-content: stretch;
    align-items: stretch;
    /* height: 100%; */
    height: fit-content;
    overflow-y: auto;
    overflow-x: clip;
    padding: 0.25rem;
    /* background-color: yellow; */

    /* padding-right: 1rem; */

    > div {
        width: 100%;
        height: 100%;
    }


    [aria-selected="true"] {
        outline: 2px solid var(--purple-gradient);
    }

    /* .file-preview > * {
        width: 100%;

        -webkit-user-drag: none;
    } */

    .selectable {
        user-select: none;
        -webkit-user-drag: none;
    }
`
