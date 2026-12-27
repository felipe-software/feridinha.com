import styled from "styled-components"

export const Container = styled.div`
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
    width: min(100% - 2rem, 38rem);
    max-height: min(40rem, 100vh - 2rem);
    padding: 1.5rem;
    border-radius: var(--border-radius-l);
    background-color: var(--base-dark);
    color: var(--foreground);
    outline: none;

    .heading {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
    }

    .files {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
        overflow-y: auto;
        list-style: none;
    }

    .actions {
        display: flex;
        justify-content: flex-end;
        gap: 0.5rem;
    }

    button:disabled {
        opacity: 0.5;
        cursor: not-allowed;
    }
`

export const FileRow = styled.li`
    display: flex;
    align-items: center;
    gap: 1rem;
    padding: 0.75rem 1rem;
    border-radius: var(--border-radius-m);
    background-color: var(--base);

    a {
        flex: 1;
        min-width: 0;
        overflow: hidden;
        color: var(--dracula-cyan);
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    span {
        white-space: nowrap;
    }
`
