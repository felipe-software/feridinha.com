import type { OAuthProvider } from "@prisma/client";

export interface OAuthToken {
    accessToken: string;
}

export interface OAuthProfile {
    providerAccountId: string;
    displayName: string;
    profileImage: string;
    color: string;
}

export interface OAuthNativeLogin {
    options: Record<string, string>;
    fetchProfile: (credential: string, verifier: string) => Promise<OAuthProfile>;
}

export interface OAuthProviderAdapter {
    provider: OAuthProvider;
    redirectUri: string;
    getAuthorizationUrl: (state: string, redirectUri?: string) => string;
    exchangeCode: (code: string, redirectUri?: string) => Promise<OAuthToken>;
    fetchProfile: (accessToken: string) => Promise<OAuthProfile>;
    native?: OAuthNativeLogin;
}
