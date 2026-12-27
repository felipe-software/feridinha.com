import { afterEach, describe, expect, test } from "bun:test";
import { envSchema } from "@/config/env";
import {
    getOAuthProvider,
    hasCompleteOAuthProviderConfig,
    isOAuthProviderEnabled,
} from "@/services/oauth";
import createDiscordOAuthProvider from "@/services/oauth/discord";
import createGoogleOAuthProvider from "@/services/oauth/google";
import { ExternalServiceError } from "@/utils/httpErrors";
import axios, { AxiosHeaders, type AxiosAdapter, type AxiosResponse } from "axios";
import crypto from "crypto";
import jwt from "jsonwebtoken";

const originalAdapter = axios.defaults.adapter;

const response = (config: Parameters<AxiosAdapter>[0], data: unknown, status = 200): AxiosResponse => ({
    data,
    status,
    statusText: status === 200 ? "OK" : "Error",
    headers: new AxiosHeaders(),
    config,
});

afterEach(() => {
    axios.defaults.adapter = originalAdapter;
});

describe("Optional OAuth provider configuration", () => {
    test("accepts missing Google and Discord variables", () => {
        const parsed = envSchema.parse({
            ...process.env,
            GOOGLE_CLIENT_ID: "",
            GOOGLE_CLIENT_SECRET: undefined,
            GOOGLE_REDIRECT_URL: "",
            DISCORD_CLIENT_ID: undefined,
            DISCORD_CLIENT_SECRET: "",
            DISCORD_REDIRECT_URL: undefined,
        });

        expect(parsed.GOOGLE_CLIENT_ID).toBeUndefined();
        expect(parsed.GOOGLE_CLIENT_SECRET).toBeUndefined();
        expect(parsed.GOOGLE_REDIRECT_URL).toBeUndefined();
        expect(parsed.DISCORD_CLIENT_ID).toBeUndefined();
        expect(parsed.DISCORD_CLIENT_SECRET).toBeUndefined();
        expect(parsed.DISCORD_REDIRECT_URL).toBeUndefined();
    });

    test("only enables a provider with complete configuration", () => {
        expect(hasCompleteOAuthProviderConfig({
            clientId: "client",
            clientSecret: "secret",
        })).toBe(false);
        expect(hasCompleteOAuthProviderConfig({
            clientId: "client",
            clientSecret: "secret",
            redirectUri: "https://example.com/callback",
        })).toBe(true);
        expect(isOAuthProviderEnabled("google")).toBe(true);
        expect(isOAuthProviderEnabled("discord")).toBe(true);
    });
});

describe("Google OAuth adapter", () => {
    const google = getOAuthProvider("google");

    test("monta autorização com state e escopos mínimos", () => {
        const url = new URL(google.getAuthorizationUrl("google-state"));
        expect(url.origin).toBe("https://accounts.google.com");
        expect(url.searchParams.get("state")).toBe("google-state");
        expect(url.searchParams.get("scope")).toBe("openid profile");
        expect(url.searchParams.get("response_type")).toBe("code");
        expect(url.searchParams.has("email")).toBe(false);
    });

    test("troca code e mapeia sub, nome e foto", async () => {
        axios.defaults.adapter = (async (config) => {
            if (config.url?.includes("/token")) {
                expect(config.method).toBe("post");
                expect(config.data).toContain("code=google-code");
                expect(config.data).not.toContain("email");
                return response(config, { access_token: "google-access" });
            }
            expect(config.url).toBe("https://openidconnect.googleapis.com/v1/userinfo");
            expect(config.headers.get("Authorization")).toBe("Bearer google-access");
            return response(config, {
                sub: "google-sub",
                name: "Google Name",
                picture: "https://example.com/google.png",
            });
        }) satisfies AxiosAdapter;

        expect(await google.exchangeCode("google-code")).toEqual({ accessToken: "google-access" });
        expect(await google.fetchProfile("google-access")).toEqual({
            providerAccountId: "google-sub",
            displayName: "Google Name",
            profileImage: "https://example.com/google.png",
            color: "#ffffff",
        });
    });

    test("sanitiza falhas externas", async () => {
        axios.defaults.adapter = (async () => {
            throw Object.assign(new Error("client_secret=sentinel access_token=sentinel"), {
                response: { status: 401 },
            });
        }) satisfies AxiosAdapter;

        const error = await google.exchangeCode("bad").catch((caught) => caught);
        expect(error).toBeInstanceOf(ExternalServiceError);
        expect(error).toMatchObject({ code: "google_auth_failed", upstreamStatus: 401 });
        expect(JSON.stringify(error)).not.toContain("client_secret");
        expect(JSON.stringify(error)).not.toContain("access_token");
    });
});

describe("Discord OAuth adapter", () => {
    const discord = getOAuthProvider("discord");

    test("monta autorização apenas com identify", () => {
        const url = new URL(discord.getAuthorizationUrl("discord-state"));
        expect(url.origin).toBe("https://discord.com");
        expect(url.searchParams.get("state")).toBe("discord-state");
        expect(url.searchParams.get("scope")).toBe("identify");
        expect(url.searchParams.get("response_type")).toBe("code");
    });

    test("troca code e mapeia perfil e cor", async () => {
        axios.defaults.adapter = (async (config) => {
            if (config.url?.includes("/oauth2/token")) {
                expect(config.method).toBe("post");
                expect(config.data).toContain("code=discord-code");
                return response(config, { access_token: "discord-access" });
            }
            expect(config.url).toBe("https://discord.com/api/v10/users/@me");
            expect(config.headers.get("Authorization")).toBe("Bearer discord-access");
            return response(config, {
                id: "123456789",
                username: "username",
                global_name: "Display Name",
                avatar: "avatar-hash",
                accent_color: 0x123abc,
            });
        }) satisfies AxiosAdapter;

        expect(await discord.exchangeCode("discord-code")).toEqual({ accessToken: "discord-access" });
        expect(await discord.fetchProfile("discord-access")).toEqual({
            providerAccountId: "123456789",
            displayName: "Display Name",
            profileImage: "https://cdn.discordapp.com/avatars/123456789/avatar-hash.png?size=256",
            color: "#123abc",
        });
    });

    test("usa fallbacks sem avatar, nome global ou cor", async () => {
        axios.defaults.adapter = (async (config) =>
            response(config, {
                id: "987654321",
                username: "fallback-user",
                global_name: null,
                avatar: null,
                accent_color: null,
            })) satisfies AxiosAdapter;

        expect(await discord.fetchProfile("discord-access")).toMatchObject({
            providerAccountId: "987654321",
            displayName: "fallback-user",
            profileImage: expect.stringContaining("/icon.png"),
            color: "#ffffff",
        });
    });
});

describe("Native app login", () => {
    const verifier = "v".repeat(72);
    const config = { clientId: "client", clientSecret: "secret", redirectUri: "https://example.com/callback" };

    test("stays off until it is configured", () => {
        expect(createGoogleOAuthProvider(config).native).toBeUndefined();
        expect(createDiscordOAuthProvider(config).native).toBeUndefined();
    });

    describe("Google", () => {
        const { publicKey, privateKey } = crypto.generateKeyPairSync("rsa", { modulusLength: 2048 });
        const native = createGoogleOAuthProvider({ ...config, isAppLoginEnabled: true }).native!;
        const nonce = crypto.createHash("sha256").update(verifier).digest("hex");
        const signToken = (claims: object = {}) =>
            jwt.sign(
                { aud: "client", iss: "https://accounts.google.com", sub: "google-sub", name: "Name", nonce, ...claims },
                privateKey,
                { algorithm: "RS256", keyid: "key", expiresIn: 60 },
            );
        const serveSigningKey = () => {
            axios.defaults.adapter = (async (request) =>
                response(request, {
                    keys: [{ ...publicKey.export({ format: "jwk" }), kid: "key" }],
                })) satisfies AxiosAdapter;
        };

        test("maps the profile of a valid token", async () => {
            serveSigningKey();
            expect(native.options).toEqual({ clientId: "client" });
            expect(await native.fetchProfile(signToken(), verifier)).toMatchObject({
                providerAccountId: "google-sub",
                displayName: "Name",
            });
        });

        test.each([
            ["another audience", { aud: "other" }, verifier],
            ["another issuer", { iss: "https://example.com" }, verifier],
            ["an expired token", { iat: 1, exp: 2 }, verifier],
            ["another verifier", {}, "w".repeat(72)],
        ])("rejects %s", async (_case, claims, usedVerifier) => {
            serveSigningKey();
            const token =
                "exp" in claims
                    ? jwt.sign({ aud: "client", iss: "accounts.google.com", sub: "sub", nonce, ...claims }, privateKey, {
                          algorithm: "RS256",
                          keyid: "key",
                      })
                    : signToken(claims);
            const error = await native.fetchProfile(token, usedVerifier).catch((caught) => caught);
            expect(error).toMatchObject({ code: "google_auth_failed", upstreamStatus: 400 });
        });
    });

    test("exchanges the Discord code with the app redirect and the verifier", async () => {
        const appRedirectUri = "discord-1:/authorize/callback";
        const native = createDiscordOAuthProvider({ ...config, appRedirectUri }).native!;
        axios.defaults.adapter = (async (request) => {
            if (!request.url?.includes("/oauth2/token")) return response(request, { id: "1", username: "user" });
            const params = new URLSearchParams(request.data);
            expect(params.get("redirect_uri")).toBe(appRedirectUri);
            expect(params.get("code_verifier")).toBe(verifier);
            expect(params.get("code")).toBe("discord-code");
            return response(request, { access_token: "discord-access" });
        }) satisfies AxiosAdapter;

        expect(native.options).toEqual({ clientId: "client", redirectUri: appRedirectUri });
        expect(await native.fetchProfile("discord-code", verifier)).toMatchObject({ providerAccountId: "1" });
    });
});
