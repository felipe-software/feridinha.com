import styled from "styled-components"

export const Card = styled.div<{ $fill: number }>`
    display: flex;
    flex: none;
    flex-direction: column;
    justify-content: space-between;
    gap: 0.75rem;
    box-sizing: border-box;
    width: calc(min(36rem, 88vw) * ${({ $fill }) => $fill});
    padding: 1rem;
    border-radius: var(--border-radius-l);
    background-color: var(--base-dark);
    color: var(--foreground);
`

export const Content = styled.p`
    margin: 0;
    font-size: 1.0625rem;
    line-height: 1.4;
    overflow-wrap: anywhere;
`

export const Author = styled.div`
    display: flex;
    align-items: center;
    gap: 0.625rem;

    img {
        width: 2.5rem;
        height: 2.5rem;
        border-radius: var(--border-radius-m);
        object-fit: cover;
    }
`

export const AuthorInfo = styled.div`
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 0.125rem;
    min-width: 0;
`

export const AuthorLink = styled.a`
    border-radius: var(--border-radius-ss);
    font-weight: 600;
    text-decoration: none;

    &:hover {
        text-decoration: underline;
    }

    &:focus-visible {
        outline: 0.125rem solid var(--nav-highlight);
        outline-offset: 0.125rem;
    }
`

export const UserSince = styled.p`
    margin: 0;
    color: color-mix(in srgb, var(--foreground) 60%, transparent);
    font-size: 0.8125rem;
    text-wrap: balance;
`
