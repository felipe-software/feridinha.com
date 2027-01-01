import { myEnv } from "@/config/env";
import { getRequestSite } from "@/config/sites";
import achievements, { achievementsOrder } from "@/handlers/achievements";
import session from "@/handlers/session";
import { AUTHENTICATED_USER_INCLUDE } from "@/models/userModel";
import database from "@/services/database";
import { findOrCreateDemoUser, isAccessCodeValid } from "@/services/accessCode";
import { findOrCreateOAuthUser } from "@/services/oauth/accounts";
import { mergeOAuthUsers, OAuthMergeError } from "@/services/oauth/merge";
import {
    getNativeLoginOptions,
    getOAuthProvider,
    isOAuthProviderEnabled,
    OAUTH_PROVIDER_SLUGS,
    parseOAuthProvider,
    providerFromSlug,
    providerToSlug,
    type OAuthProviderAdapter,
    type OAuthProviderSlug,
} from "@/services/oauth";
import {
    appChallengeSchema,
    appLoginStore,
    createOAuthState,
    linkCompletionStore,
    linkInitStore,
    mergeConfirmationStore,
    oauthStateMaxAgeMs,
    oauthStatesMatch,
    oauthStateStore,
} from "@/services/oauth/state";
import { readCookie } from "@/utils/cookies";
import { ExternalServiceError } from "@/utils/httpErrors";
import type {
    completeAppLoginSchema,
    completeCodeLoginSchema,
    completeNativeLoginSchema,
} from "@/validations/login";
import { Prisma } from "@prisma/client";
import crypto from "crypto";
import type { AuthenticatedUser } from "@/models/userModel";
import type { Request, RequestHandler, Response } from "express";
import type { z } from "zod";
import constants from "@/constants";
import posthog from "@/services/posthog";

export { createOAuthState, oauthStatesMatch };

export const OAUTH_STATE_COOKIE = "fd_oauth_state";
const TOKEN_COOKIE_MAX_AGE = 2 * 60 * 1000;
const APP_LOGIN_URL = "com.feridinha.login://done";

const oauthCookieOptions = (provider: OAuthProviderSlug) => ({
    httpOnly: true,
    sameSite: "lax" as const,
    secure: myEnv.NODE_ENV === "production",
    path: `/login/${provider}`,
});

const resolveProvider = (req: Request, res: Response) => {
    const slug = parseOAuthProvider(req.params.provider);
    if (!slug) {
        res.status(404).error(req.t("auth.oauthProviderInvalid"), "oauth_provider_invalid");
        return null;
    }
    if (!isOAuthProviderEnabled(slug)) {
        res.status(503).error(req.t("auth.oauthProviderDisabled"), "oauth_provider_disabled");
        return null;
    }
    return { slug, adapter: getOAuthProvider(slug) };
};

const resolveProviderName = (req: Request, res: Response) => {
    const slug = parseOAuthProvider(req.params.provider);
    if (!slug) {
        res.status(404).error(req.t("auth.oauthProviderInvalid"), "oauth_provider_invalid");
        return null;
    }
    return { slug, provider: providerFromSlug(slug) };
};

const sendProviderError = (req: Request, res: Response, error: unknown) => {
    const status = error instanceof ExternalServiceError ? error.upstreamStatus : 502;
    return res.status(status).error(req.t("auth.oauthUpstreamError"), "oauth_upstream_error");
};

const clientRedirect = (req: Request, pathname: string, fragmentKey: string, value: string) => {
    const url = new URL(pathname, getRequestSite(req).clientUrl);
    url.hash = `${fragmentKey}=${encodeURIComponent(value)}`;
    return url.toString();
};

const getRedirectUri = (req: Request, adapter: OAuthProviderAdapter) =>
    getRequestSite(req).toSiteUrl(adapter.redirectUri);

const redirectWithOAuthError = (req: Request, res: Response, code: string) =>
    res.redirect(clientRedirect(req, "/", "oauth-error", code));

const redirectToApp = (res: Response, params: Record<string, string>) =>
    res.redirect(`${APP_LOGIN_URL}?${new URLSearchParams(params)}`);

const oauthRedirect: RequestHandler = async (req, res) => {
    const provider = resolveProvider(req, res);
    if (!provider) return;

    const { success, data: appChallenge } = appChallengeSchema.optional().safeParse(req.query.challenge);
    if (!success) {
        return res.status(400).error(req.t("auth.oauthStateInvalid"), "oauth_state_invalid");
    }

    const state = await oauthStateStore.create({
        provider: provider.adapter.provider,
        intent: "login",
        appChallenge,
    });
    res.cookie(OAUTH_STATE_COOKIE, state, {
        ...oauthCookieOptions(provider.slug),
        maxAge: oauthStateMaxAgeMs,
    });
    res.redirect(provider.adapter.getAuthorizationUrl(state, getRedirectUri(req, provider.adapter)));
};

const startLink: RequestHandler = async (req, res) => {
    const provider = resolveProvider(req, res);
    if (!provider) return;

    const alreadyLinked = await database.oAuthAccount.findUnique({
        where: {
            userId_provider: {
                userId: req.session.user!.id,
                provider: provider.adapter.provider,
            },
        },
    });
    if (alreadyLinked) {
        return res
            .status(409)
            .error(req.t("auth.oauthProviderAlreadyLinked"), "oauth_provider_already_linked");
    }

    const ticket = await linkInitStore.create({
        provider: provider.adapter.provider,
        expectedUserId: req.session.user!.id,
        isAppLink: req.body?.client === "app",
    });
    const redirectUrl = new URL(`/login/${provider.slug}/link/redirect`, getRedirectUri(req, provider.adapter));
    redirectUrl.searchParams.set("ticket", ticket);
    res.success(null, { redirectUrl: redirectUrl.toString() }, "oauth_link_started");
};

const linkRedirect: RequestHandler = async (req, res) => {
    const provider = resolveProvider(req, res);
    if (!provider) return;
    const ticket = typeof req.query.ticket === "string" ? req.query.ticket : "";
    const linkData = ticket ? await linkInitStore.consume(ticket) : null;

    if (!linkData || linkData.provider !== provider.adapter.provider) {
        return res.status(400).error(req.t("auth.oauthLinkTicketInvalid"), "oauth_link_ticket_invalid");
    }

    const state = await oauthStateStore.create({
        provider: provider.adapter.provider,
        intent: "link",
        expectedUserId: linkData.expectedUserId,
        isAppLink: linkData.isAppLink,
    });
    res.cookie(OAUTH_STATE_COOKIE, state, {
        ...oauthCookieOptions(provider.slug),
        maxAge: oauthStateMaxAgeMs,
    });
    res.redirect(provider.adapter.getAuthorizationUrl(state, getRedirectUri(req, provider.adapter)));
};

const createApplicationSession = async (userId: string) => {
    const sessionId = crypto.randomUUID();
    const token = await session.createJwt(sessionId);
    const user = await database.user.update({
        where: { id: userId, deletedAt: null },
        data: { sessions: { push: sessionId } },
        include: AUTHENTICATED_USER_INCLUDE,
    });
    return { token, user };
};

const oauthCallback: RequestHandler = async (req, res) => {
    const provider = resolveProvider(req, res);
    if (!provider) return;

    const cookieOptions = oauthCookieOptions(provider.slug);
    const storedState = readCookie(req.headers.cookie, OAUTH_STATE_COOKIE);
    res.clearCookie(OAUTH_STATE_COOKIE, cookieOptions);
    if (!oauthStatesMatch(storedState, req.query.state)) {
        return res.status(400).error(req.t("auth.oauthStateInvalid"), "oauth_state_invalid");
    }

    const stateData = await oauthStateStore.consume(storedState!);
    if (!stateData || stateData.provider !== provider.adapter.provider) {
        return res.status(400).error(req.t("auth.oauthStateInvalid"), "oauth_state_invalid");
    }

    const isFromApp = Boolean(stateData.appChallenge || stateData.isAppLink);
    if (typeof req.query.error === "string") {
        if (isFromApp) return redirectToApp(res, { error: "oauth_access_denied" });
        return redirectWithOAuthError(req, res, "oauth_access_denied");
    }
    if (typeof req.query.code !== "string" || !req.query.code) {
        return res.status(400).error(req.t("auth.oauthCodeInvalid"), "oauth_code_invalid");
    }

    try {
        const redirectUri = getRedirectUri(req, provider.adapter);
        const token = await provider.adapter.exchangeCode(req.query.code, redirectUri);
        const profile = await provider.adapter.fetchProfile(token.accessToken);

        if (stateData.intent === "link") {
            if (!stateData.expectedUserId) {
                return res.status(400).error(req.t("auth.oauthStateInvalid"), "oauth_state_invalid");
            }
            const completionTicket = await linkCompletionStore.create({
                provider: provider.adapter.provider,
                providerAccountId: profile.providerAccountId,
                providerDisplayName: profile.displayName,
                providerProfileImage: profile.profileImage,
                expectedUserId: stateData.expectedUserId,
            });
            if (stateData.isAppLink) return redirectToApp(res, { ticket: completionTicket });
            return res.redirect(clientRedirect(req, "/dashboard", "oauth-link", completionTicket));
        }

        const { user: oauthUser, isNewUser } = await findOrCreateOAuthUser(
            provider.adapter.provider,
            profile,
        );
        if (stateData.appChallenge) {
            const ticket = await appLoginStore.create({
                userId: oauthUser.id,
                challenge: stateData.appChallenge,
            });
            posthog.capture(
                oauthUser.id,
                isNewUser ? "user_signed_up" : "user_logged_in",
                { oauth_provider: provider.slug, client: "app", site: getRequestSite(req).id },
            );
            return redirectToApp(res, { ticket });
        }
        const appSession = await createApplicationSession(oauthUser.id);
        req.session = { user: appSession.user };
        posthog.capture(
            oauthUser.id,
            isNewUser ? "user_signed_up" : "user_logged_in",
            { oauth_provider: provider.slug, site: getRequestSite(req).id },
        );
        const { clientUrl, cookieDomain } = getRequestSite(req);
        res.cookie("Token", appSession.token, {
            httpOnly: false,
            sameSite: "lax",
            secure: myEnv.NODE_ENV === "production",
            path: "/",
            domain: cookieDomain,
            maxAge: TOKEN_COOKIE_MAX_AGE,
        });
        return res.redirect(new URL("/", clientUrl).toString());
    } catch (error) {
        if (isFromApp) return redirectToApp(res, { error: "oauth_upstream_error" });
        return sendProviderError(req, res, error);
    }
};

const completeAppLogin: RequestHandler = async (req, res) => {
    const { ticket, verifier } = req.body as z.infer<typeof completeAppLoginSchema>;
    const loginData = await appLoginStore.consume(ticket);
    const challenge = crypto.createHash("sha256").update(verifier).digest("hex");
    if (!loginData || !oauthStatesMatch(loginData.challenge, challenge)) {
        return res.status(400).error(req.t("auth.oauthStateInvalid"), "oauth_state_invalid");
    }

    const { token } = await createApplicationSession(loginData.userId);
    return res.success(null, { token }, "oauth_app_login_completed");
};

const getNativeLogin: RequestHandler = (_req, res) => {
    res.success(null, getNativeLoginOptions());
};

const resolveNativeProvider = (req: Request, res: Response) => {
    const { provider: slug, credential, verifier } = req.body as z.infer<typeof completeNativeLoginSchema>;
    const adapter = isOAuthProviderEnabled(slug) ? getOAuthProvider(slug) : null;
    const native = adapter?.native;
    if (!native) {
        res.status(503).error(req.t("auth.oauthProviderDisabled"), "oauth_provider_disabled");
        return null;
    }
    return { slug, provider: adapter.provider, fetchProfile: () => native.fetchProfile(credential, verifier) };
};

const startNativeLink: RequestHandler = async (req, res) => {
    const native = resolveNativeProvider(req, res);
    if (!native) return;

    try {
        const profile = await native.fetchProfile();
        const ticket = await linkCompletionStore.create({
            provider: native.provider,
            providerAccountId: profile.providerAccountId,
            providerDisplayName: profile.displayName,
            providerProfileImage: profile.profileImage,
            expectedUserId: req.session.user!.id,
        });
        return res.success(null, { ticket }, "oauth_link_started");
    } catch (error) {
        return sendProviderError(req, res, error);
    }
};

const completeNativeLogin: RequestHandler = async (req, res) => {
    const native = resolveNativeProvider(req, res);
    if (!native) return;
    const { slug, provider } = native;

    try {
        const profile = await native.fetchProfile();
        const { user, isNewUser } = await findOrCreateOAuthUser(provider, profile);
        const { token } = await createApplicationSession(user.id);
        posthog.capture(
            user.id,
            isNewUser ? "user_signed_up" : "user_logged_in",
            { oauth_provider: slug, client: "app", site: getRequestSite(req).id },
        );
        return res.success(null, { token }, "oauth_app_login_completed");
    } catch (error) {
        return sendProviderError(req, res, error);
    }
};

const completeCodeLogin: RequestHandler = async (req, res) => {
    const { code } = req.body as z.infer<typeof completeCodeLoginSchema>;
    if (!isAccessCodeValid(code)) {
        return res.status(401).error(req.t("auth.accessCodeInvalid"), "access_code_invalid");
    }

    const user = await findOrCreateDemoUser();
    const { token } = await createApplicationSession(user.id);
    return res.success(null, { token }, "access_code_login_completed");
};

const createMergeConfirmation = async ({
    targetUser,
    sourceUserId,
    provider,
    providerAccountId,
    providerDisplayName,
    providerProfileImage,
}: {
    targetUser: NonNullable<Request["session"]["user"]>;
    sourceUserId: string;
    provider: Parameters<typeof providerToSlug>[0];
    providerAccountId: string;
    providerDisplayName: string;
    providerProfileImage: string;
}) => {
    const userPreviewSelect = {
        name: true,
        oauthAccounts: {
            select: {
                provider: true,
                displayName: true,
            },
        },
    } as const;
    const [currentTarget, sourceUser] = await Promise.all([
        database.user.findUnique({ where: { id: targetUser.id }, select: userPreviewSelect }),
        database.user.findUnique({ where: { id: sourceUserId }, select: userPreviewSelect }),
    ]);
    if (!currentTarget || !sourceUser) return null;

    type PreviewUser = NonNullable<typeof sourceUser>;
    const identities = (
        user: PreviewUser,
        verifiedIdentity?: { provider: typeof provider; name: string },
    ) => {
        const accounts = new Map(user.oauthAccounts.map((account) => [providerToSlug(account.provider), account]));
        return OAUTH_PROVIDER_SLUGS.flatMap((slug) => {
            const account = accounts.get(slug);
            if (!account) return [];
            return [{
                provider: slug,
                name: verifiedIdentity?.provider === account.provider
                    ? verifiedIdentity.name
                    : account.displayName ?? user.name,
            }];
        });
    };

    const ticket = await mergeConfirmationStore.create({
        provider,
        providerAccountId,
        providerDisplayName,
        providerProfileImage,
        expectedUserId: targetUser.id,
        sourceUserId,
    });
    return {
        kind: "merge_required" as const,
        provider: providerToSlug(provider),
        ticket,
        accountToKeep: {
            identities: identities(currentTarget),
        },
        accountToMerge: {
            identities: identities(sourceUser, {
                provider,
                name: providerDisplayName,
            }),
        },
    };
};

const completeLink: RequestHandler = async (req, res) => {
    const ticket = typeof req.body?.ticket === "string" ? req.body.ticket : "";
    const linkData = ticket ? await linkCompletionStore.consume(ticket) : null;
    if (!linkData) {
        return res.status(400).error(req.t("auth.oauthLinkTicketInvalid"), "oauth_link_ticket_invalid");
    }
    if (linkData.expectedUserId !== req.session.user!.id) {
        return res.status(403).error(req.t("auth.oauthLinkUserMismatch"), "oauth_link_user_mismatch");
    }

    const identityWhere = {
        provider_providerAccountId: {
            provider: linkData.provider,
            providerAccountId: linkData.providerAccountId,
        },
    };
    const existingIdentity = await database.oAuthAccount.findUnique({ where: identityWhere });
    if (existingIdentity) {
        if (existingIdentity.userId !== req.session.user!.id) {
            const confirmation = await createMergeConfirmation({
                targetUser: req.session.user!,
                sourceUserId: existingIdentity.userId,
                provider: linkData.provider,
                providerAccountId: linkData.providerAccountId,
                providerDisplayName: linkData.providerDisplayName,
                providerProfileImage: linkData.providerProfileImage,
            });
            if (!confirmation) {
                return res.status(409).error(req.t("auth.oauthMergeStale"), "oauth_merge_stale");
            }
            return res.success(
                req.t("auth.oauthMergeRequired"),
                confirmation,
                "oauth_merge_required",
            );
        }
        const refreshedIdentity = await database.oAuthAccount.update({
            where: identityWhere,
            data: {
                displayName: linkData.providerDisplayName,
                profileImage: linkData.providerProfileImage,
                lastLoginAt: new Date(),
            },
        });
        return res.success(
            req.t("auth.oauthLinked"),
            {
                kind: "linked" as const,
                provider: providerToSlug(linkData.provider),
                linkedAt: refreshedIdentity.createdAt,
            },
            "oauth_account_linked",
        );
    }

    const existingProvider = await database.oAuthAccount.findUnique({
        where: {
            userId_provider: {
                userId: req.session.user!.id,
                provider: linkData.provider,
            },
        },
    });
    if (existingProvider) {
        return res
            .status(409)
            .error(req.t("auth.oauthProviderAlreadyLinked"), "oauth_provider_already_linked");
    }

    try {
        const account = await database.$transaction(async (tx) => {
            return tx.oAuthAccount.create({
                data: {
                    provider: linkData.provider,
                    providerAccountId: linkData.providerAccountId,
                    displayName: linkData.providerDisplayName,
                    profileImage: linkData.providerProfileImage,
                    userId: req.session.user!.id,
                    lastLoginAt: new Date(),
                },
            });
        });
        return res.success(
            req.t("auth.oauthLinked"),
            {
                kind: "linked" as const,
                provider: providerToSlug(account.provider),
                linkedAt: account.createdAt,
            },
            "oauth_account_linked",
        );
    } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
            const concurrentIdentity = await database.oAuthAccount.findUnique({
                where: identityWhere,
            });
            if (concurrentIdentity?.userId === req.session.user!.id) {
                const refreshedIdentity = await database.oAuthAccount.update({
                    where: identityWhere,
                    data: {
                        displayName: linkData.providerDisplayName,
                        profileImage: linkData.providerProfileImage,
                        lastLoginAt: new Date(),
                    },
                });
                return res.success(
                    req.t("auth.oauthLinked"),
                    {
                        kind: "linked" as const,
                        provider: providerToSlug(concurrentIdentity.provider),
                        linkedAt: refreshedIdentity.createdAt,
                    },
                    "oauth_account_linked",
                );
            }
            if (concurrentIdentity) {
                const confirmation = await createMergeConfirmation({
                    targetUser: req.session.user!,
                    sourceUserId: concurrentIdentity.userId,
                    provider: linkData.provider,
                    providerAccountId: linkData.providerAccountId,
                    providerDisplayName: linkData.providerDisplayName,
                    providerProfileImage: linkData.providerProfileImage,
                });
                if (!confirmation) {
                    return res.status(409).error(req.t("auth.oauthMergeStale"), "oauth_merge_stale");
                }
                return res.success(
                    req.t("auth.oauthMergeRequired"),
                    confirmation,
                    "oauth_merge_required",
                );
            }

            const concurrentProvider = await database.oAuthAccount.findUnique({
                where: {
                    userId_provider: {
                        userId: req.session.user!.id,
                        provider: linkData.provider,
                    },
                },
            });
            if (concurrentProvider) {
                return res
                    .status(409)
                    .error(req.t("auth.oauthProviderAlreadyLinked"), "oauth_provider_already_linked");
            }
            return res
                .status(409)
                .error(req.t("auth.oauthAccountAlreadyLinked"), "oauth_account_already_linked");
        }
        throw error;
    }
};

const completeMerge: RequestHandler = async (req, res) => {
    const ticket = typeof req.body?.ticket === "string" ? req.body.ticket : "";
    const mergeData = ticket ? await mergeConfirmationStore.consume(ticket) : null;
    if (!mergeData) {
        return res.status(400).error(req.t("auth.oauthMergeTicketInvalid"), "oauth_merge_ticket_invalid");
    }
    if (mergeData.expectedUserId !== req.session.user!.id) {
        return res.status(403).error(req.t("auth.oauthMergeUserMismatch"), "oauth_merge_user_mismatch");
    }

    try {
        const result = await mergeOAuthUsers({
            targetUserId: req.session.user!.id,
            sourceUserId: mergeData.sourceUserId,
            provider: mergeData.provider,
            providerAccountId: mergeData.providerAccountId,
            providerDisplayName: mergeData.providerDisplayName,
            providerProfileImage: mergeData.providerProfileImage,
        });
        return res.success(
            req.t("auth.oauthMerged"),
            {
                provider: providerToSlug(mergeData.provider),
                linkedAt: result.linkedAt,
            },
            "oauth_users_merged",
        );
    } catch (error) {
        if (error instanceof OAuthMergeError) {
            if (error.code === "provider_conflict") {
                return res
                    .status(409)
                    .error(req.t("auth.oauthMergeProviderConflict"), "oauth_merge_provider_conflict");
            }
            return res.status(409).error(req.t("auth.oauthMergeStale"), "oauth_merge_stale");
        }
        throw error;
    }
};

const setPrimaryAccount: RequestHandler = async (req, res) => {
    const providerSlug = parseOAuthProvider(req.body?.provider);
    if (!providerSlug) {
        return res.status(400).error(req.t("auth.oauthPrimaryInvalid"), "oauth_primary_profile_invalid");
    }
    const provider = providerFromSlug(providerSlug);

    const profile = await database.$transaction(async (tx) => {
        await tx.$queryRaw(
            Prisma.sql`SELECT "id" FROM "User" WHERE "id" = ${req.session.user!.id} FOR UPDATE`,
        );
        const account = await tx.oAuthAccount.findUnique({
            where: { userId_provider: { userId: req.session.user!.id, provider } },
            include: { user: true },
        });
        if (!account) return null;

        const name = account.displayName ?? account.user.name;
        const profileImage = account.profileImage ?? account.user.profileImage;
        await tx.user.update({
            where: { id: account.userId },
            data: {
                primaryOAuthProvider: provider,
                name,
                profileImage,
            },
        });
        return { provider: providerSlug, name, profileImage };
    });

    if (!profile) {
        return res.status(404).error(req.t("auth.oauthAccountNotLinked"), "oauth_account_not_linked");
    }
    return res.success(
        req.t("auth.oauthPrimaryUpdated"),
        profile,
        "oauth_primary_profile_updated",
    );
};

const unlinkAccount: RequestHandler = async (req, res) => {
    const provider = resolveProviderName(req, res);
    if (!provider) return;

    const result = await database.$transaction(async (tx) => {
        await tx.$queryRaw(
            Prisma.sql`SELECT "id" FROM "User" WHERE "id" = ${req.session.user!.id} FOR UPDATE`,
        );
        const lockedUser = await tx.user.findUnique({
            where: { id: req.session.user!.id },
            select: {
                primaryOAuthProvider: true,
                name: true,
                profileImage: true,
            },
        });
        if (!lockedUser) return "missing" as const;
        const accounts = await tx.oAuthAccount.findMany({
            where: { userId: req.session.user!.id },
            orderBy: { createdAt: "asc" },
            select: {
                provider: true,
                providerAccountId: true,
                displayName: true,
                profileImage: true,
            },
        });
        const target = accounts.find((account) => account.provider === provider.provider);
        if (!target) return "missing" as const;
        if (accounts.length <= 1) return "last" as const;

        await tx.oAuthAccount.delete({
            where: {
                provider_providerAccountId: {
                    provider: target.provider,
                    providerAccountId: target.providerAccountId,
                },
            },
        });
        if (lockedUser.primaryOAuthProvider === target.provider) {
            const fallback = accounts.find((account) => account.provider !== target.provider)!;
            await tx.user.update({
                where: { id: req.session.user!.id },
                data: {
                    primaryOAuthProvider: fallback.provider,
                    name: fallback.displayName ?? lockedUser.name,
                    profileImage: fallback.profileImage ?? lockedUser.profileImage,
                },
            });
        }
        return "deleted" as const;
    });

    if (result === "missing") {
        return res.status(404).error(req.t("auth.oauthAccountNotLinked"), "oauth_account_not_linked");
    }
    if (result === "last") {
        return res.status(409).error(req.t("auth.oauthLastProvider"), "last_login_provider");
    }
    return res.success(req.t("auth.oauthUnlinked"), { provider: provider.slug }, "oauth_account_unlinked");
};

const readableUploadLimit = (role: AuthenticatedUser["role"]) =>
    constants.upload.fileLimitPerRole[role] / 1024 / 1024;

const getSession: RequestHandler = async (req, res) => {
    res.success(null, { readableLimit: readableUploadLimit(req.session.user!.role) });
};

const validateLogin: RequestHandler = async (req, res) => {
    const user = req.session.user!;
    const { token } = req.session;
    await achievements.handleUpdate(user, { context: "login" });
    const [allAchievements, albums, uploads] = await Promise.all([
        database.achievement.findMany({}),
        database.album.findMany({ where: { userId: user.id } }),
        database.upload.findMany({ where: { userId: user.id } }),
    ]);
    const userAchievementsIds = user.achievements.map((achievement) => achievement.id);
    const resultAchievements = allAchievements
        .map((achievement) => {
            const order = (achievementsOrder as Record<string, number>)[achievement.id];
            if (userAchievementsIds.includes(achievement.id)) return { ...achievement, order };
            return { ...achievement, secretUrl: null, description: null, order };
        })
        .toSorted((a, b) => a.order - b.order);

    return res.success(null, {
        id: user.id,
        name: user.name,
        role: user.role,
        profileImage: user.profileImage,
        color: user.color,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
        albums,
        uploads,
        uploadCount: user.uploadCount,
        moderatedCommunities: user.moderatedCommunities,
        achievements: resultAchievements,
        readableLimit: readableUploadLimit(user.role),
        authProviders: user.oauthAccounts.map((account) => ({
            provider: providerToSlug(account.provider),
            linkedAt: account.createdAt,
            name: account.displayName ?? user.name,
            profileImage: account.profileImage ?? user.profileImage,
            isPrimary: account.provider === user.primaryOAuthProvider,
        })),
        renewedToken: token && (await session.renewJwt(token)),
    });
};

const loginController = {
    getSession,
    validateLogin,
    oauthCallback,
    oauthRedirect,
    completeAppLogin,
    getNativeLogin,
    completeNativeLogin,
    completeCodeLogin,
    startLink,
    startNativeLink,
    linkRedirect,
    completeLink,
    completeMerge,
    setPrimaryAccount,
    unlinkAccount,
};

export default loginController;
