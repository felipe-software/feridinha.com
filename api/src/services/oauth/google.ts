import env from "@/config/env";
import logger from "@/config/logger";
import { ExternalServiceError, getUpstreamStatus } from "@/utils/httpErrors";
import { OAuthProvider } from "@prisma/client";
import axios from "axios";
import crypto from "crypto";
import jwt from "jsonwebtoken";
import { z } from "zod";
import type { OAuthProfile, OAuthProviderAdapter } from "./types";

interface GoogleOAuthConfig {
    clientId: string;
    clientSecret: string;
    redirectUri: string;
    isAppLoginEnabled?: boolean;
}

const ID_TOKEN_ISSUERS: [string, string] = ["https://accounts.google.com", "accounts.google.com"];

const signingKeysSchema = z.object({
    keys: z.array(z.looseObject({ kid: z.string(), kty: z.string() })),
});

const tokenSchema = z.object({
    access_token: z.string().min(1),
});

const profileSchema = z.object({
    sub: z.string().min(1),
    name: z.string().min(1).optional(),
    picture: z.string().url().optional(),
});

const fallbackImage = () => new URL("/icon.png", env.CLIENT_URL).toString();

const toProfile = (data: unknown): OAuthProfile => {
    const { sub, name, picture } = profileSchema.parse(data);
    return {
        providerAccountId: sub,
        displayName: name ?? "Google User",
        profileImage: picture ?? fallbackImage(),
        color: "#ffffff",
    };
};

const fetchSigningKey = async (idToken: string) => {
    const response = await axios.get("https://www.googleapis.com/oauth2/v3/certs");
    const { keys } = signingKeysSchema.parse(response.data);
    const keyId = jwt.decode(idToken, { complete: true })?.header.kid;
    const key = keys.find(({ kid }) => kid === keyId);
    if (!key) throw new Error("Unknown Google signing key");
    return crypto.createPublicKey({ key, format: "jwk" });
};

const fetchProfileFromIdToken = async (clientId: string, idToken: string, verifier: string) => {
    try {
        const claims = jwt.verify(idToken, await fetchSigningKey(idToken), {
            algorithms: ["RS256"],
            audience: clientId,
            issuer: ID_TOKEN_ISSUERS,
            nonce: crypto.createHash("sha256").update(verifier).digest("hex"),
        });
        return toProfile(claims);
    } catch (error) {
        const upstreamStatus = error instanceof jwt.JsonWebTokenError ? 400 : getUpstreamStatus(error);
        logger.error({ service: "google", operation: "verify_id_token", upstreamStatus }, "Google request failed");
        throw new ExternalServiceError("google_auth_failed", upstreamStatus);
    }
};

const createGoogleOAuthProvider = ({
    clientId,
    clientSecret,
    redirectUri,
    isAppLoginEnabled,
}: GoogleOAuthConfig): OAuthProviderAdapter => ({
    provider: OAuthProvider.GOOGLE,
    redirectUri,

    getAuthorizationUrl(state, siteRedirectUri = redirectUri) {
        const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
        url.search = new URLSearchParams({
            client_id: clientId,
            redirect_uri: siteRedirectUri,
            response_type: "code",
            scope: "openid profile",
            state,
            prompt: "select_account",
        }).toString();
        return url.toString();
    },

    async exchangeCode(code, siteRedirectUri = redirectUri) {
        try {
            const response = await axios.post(
                "https://oauth2.googleapis.com/token",
                new URLSearchParams({
                    code,
                    client_id: clientId,
                    client_secret: clientSecret,
                    redirect_uri: siteRedirectUri,
                    grant_type: "authorization_code",
                }),
                {
                    headers: {
                        "Content-Type": "application/x-www-form-urlencoded",
                    },
                },
            );
            const data = tokenSchema.parse(response.data);
            return { accessToken: data.access_token };
        } catch (error) {
            const upstreamStatus = getUpstreamStatus(error);
            logger.error({ service: "google", operation: "exchange_code", upstreamStatus }, "Google request failed");
            throw new ExternalServiceError("google_auth_failed", upstreamStatus);
        }
    },

    async fetchProfile(accessToken) {
        try {
            const response = await axios.get("https://openidconnect.googleapis.com/v1/userinfo", {
                headers: { Authorization: `Bearer ${accessToken}` },
            });
            return toProfile(response.data);
        } catch (error) {
            const upstreamStatus = getUpstreamStatus(error);
            logger.error({ service: "google", operation: "fetch_profile", upstreamStatus }, "Google request failed");
            throw new ExternalServiceError("google_profile_failed", upstreamStatus);
        }
    },

    native: isAppLoginEnabled
        ? {
              options: { clientId },
              fetchProfile: (idToken, verifier) => fetchProfileFromIdToken(clientId, idToken, verifier),
          }
        : undefined,
});

export default createGoogleOAuthProvider;
