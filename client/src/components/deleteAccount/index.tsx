"use client"

import { Button } from "@/components/Button"
import DeletionGroup from "@/components/deleteAccount/DeletionGroup"
import { Box, PageContainer } from "@/components/deleteAccount/styles"
import { LoginModal } from "@/components/LoginButton"
import { useDeleteAccountMutation } from "@/hooks/mutations/useDeleteAccountMutation"
import { useModalStore } from "@/hooks/useModalStore"
import { useHasHydrated, useIsLoggedIn } from "@/hooks/useSession"
import useUserData from "@/hooks/useUserData"
import { useRouter } from "@/i18n/navigation"
import { DELETE_ACCOUNT_PATH } from "@/lib/links"
import { LOGIN_RETURN_PATH_KEY } from "@/lib/oauth"
import { clearAuthSession } from "@/services/api/authSession"
import { useTranslations } from "next-intl"
import { useEffect } from "react"
import {
    LuClock,
    LuFile,
    LuFolder,
    LuHistory,
    LuKeyRound,
    LuLink,
    LuLogOut,
    LuStar,
    LuTrash2,
    LuUser,
    LuZap,
} from "react-icons/lu"
import { toast } from "react-toastify"

const IMMEDIATE_ITEMS = [
    { icon: LuUser, key: "profile" },
    { icon: LuLink, key: "linkedAccounts" },
    { icon: LuLogOut, key: "sessions" },
    { icon: LuKeyRound, key: "apiKeys" },
] as const

const SOON_ITEMS = [
    { icon: LuFile, key: "files" },
    { icon: LuHistory, key: "history" },
    { icon: LuFolder, key: "albums" },
    { icon: LuStar, key: "review" },
] as const

const DeleteAccount = () => {
    const t = useTranslations("DeleteAccount")
    const router = useRouter()
    const isLoggedIn = useIsLoggedIn()
    const hasHydrated = useHasHydrated()
    const { data: user } = useUserData()
    const setModalPage = useModalStore((state) => state.setPage)

    const { mutate: deleteAccount, isPending } = useDeleteAccountMutation({
        onSuccess: async (response) => {
            if (!response.success) {
                toast.error(response.error)
                return
            }
            await clearAuthSession()
            toast.success(t("success"))
            router.push("/")
        },
        onError: () => {
            toast.error(t("error"))
        },
    })

    useEffect(() => {
        if (!hasHydrated) return
        if (isLoggedIn) {
            sessionStorage.removeItem(LOGIN_RETURN_PATH_KEY)
            return
        }
        sessionStorage.setItem(LOGIN_RETURN_PATH_KEY, DELETE_ACCOUNT_PATH)
        return () => sessionStorage.removeItem(LOGIN_RETURN_PATH_KEY)
    }, [hasHydrated, isLoggedIn])

    const confirmDeletion = () => {
        if (window.confirm(t("confirm"))) deleteAccount()
    }

    return (
        <PageContainer>
            <Box>
                <header>
                    <h1>{t("title")}</h1>
                    <p className="description">{t("description")}</p>
                </header>
                <div className="groups">
                    <DeletionGroup
                        icon={LuZap}
                        accent="var(--dracula-red)"
                        title={t("immediate")}
                        items={IMMEDIATE_ITEMS.map(({ icon, key }) => ({ icon, label: t(`items.${key}`) }))}
                    />
                    <DeletionGroup
                        icon={LuClock}
                        accent="var(--dracula-yellow)"
                        title={t("soon")}
                        items={SOON_ITEMS.map(({ icon, key }) => ({ icon, label: t(`items.${key}`) }))}
                    />
                </div>
                <p className="hint">{t("linksNote")}</p>
                <div className="action">
                    {isLoggedIn ? (
                        <>
                            {user && <p>{t("signedInAs", { name: user.name })}</p>}
                            <Button
                                variant="red"
                                icon={<LuTrash2 aria-hidden="true" />}
                                isLoading={isPending}
                                disabled={!user || isPending}
                                onClick={confirmDeletion}
                            >
                                {t("delete")}
                            </Button>
                        </>
                    ) : (
                        <>
                            <p>{t("signInHint")}</p>
                            <Button variant="purple" onClick={() => setModalPage({ jsx: <LoginModal /> })}>
                                {t("signIn")}
                            </Button>
                        </>
                    )}
                </div>
                <p className="hint">
                    {t.rich("help", {
                        email: (chunks) => <a href="mailto:tos@feridinha.com">{chunks}</a>,
                    })}
                </p>
            </Box>
        </PageContainer>
    )
}

export default DeleteAccount
