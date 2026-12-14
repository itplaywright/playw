"use client"

import { createContext, useContext, useState, type ReactNode } from "react"
import { Loader2 } from "lucide-react"
import Image from "next/image"
import { signIn } from "next-auth/react"
import { useLocale, useTranslations } from "next-intl"

const GoogleEnabled = createContext(false)

export function GoogleSignInContext({ enabled, children }: { enabled: boolean; children: ReactNode }) {
    return <GoogleEnabled.Provider value={enabled}>{children}</GoogleEnabled.Provider>
}

export function GoogleSignInButton({ redirectTo, disabled }: { redirectTo?: string; disabled: boolean }) {
    const enabled = useContext(GoogleEnabled)
    const locale = useLocale()
    const t = useTranslations("Auth")
    const [pending, setPending] = useState(false)
    const [error, setError] = useState(false)

    if (!enabled) return null

    async function continueWithGoogle() {
        setPending(true)
        setError(false)
        try {
            const destination = redirectTo || `/api/auth/continue?locale=${encodeURIComponent(locale)}`
            await signIn("google", { redirectTo: destination })
        } catch {
            setError(true)
            setPending(false)
        }
    }

    return (
        <div className="mt-5">
            <button
                type="button"
                onClick={continueWithGoogle}
                disabled={pending || disabled}
                className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-border bg-background px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-50"
            >
                {pending ? (
                    <Loader2 aria-hidden="true" className="size-5 shrink-0 animate-spin" />
                ) : (
                    <span className="grid size-5 shrink-0 place-items-center rounded bg-white">
                        <Image src="/google-sign-in.png" alt="" width={18} height={18} unoptimized />
                    </span>
                )}
                {t("continueWithGoogle")}
            </button>
            {error && <p role="alert" className="mt-2 text-center text-sm text-destructive">{t("googleSignInFailed")}</p>}
        </div>
    )
}
