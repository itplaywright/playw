"use client"

import { authDestination, authLink } from "@/lib/auth-destination"

import { useState } from "react"
import { signIn } from "next-auth/react"
import { useRouter, useSearchParams } from "next/navigation"
import { Link } from "@/i18n/routing"
import { motion } from "framer-motion"
import { LogIn, Mail, Lock, ArrowRight, Loader2, KeyRound } from "lucide-react"
import { useTranslations, useLocale } from "next-intl"
import { GoogleSignInButton } from "@/components/auth/GoogleSignInButton"

export default function LoginPage() {
    const t = useTranslations('Auth')
    const locale = useLocale()
    const router = useRouter()
    const searchParams = useSearchParams()
    const destination = authDestination(searchParams.get("callbackUrl"), locale)
    const callbackUrl = destination || "/" + locale + "/dashboard"
    const authError = searchParams.get("error")

    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [error, setError] = useState("")
    const [isLoading, setIsLoading] = useState(false)

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setIsLoading(true)
        setError("")

        try {
            const result = await signIn("credentials", {
                email,
                password,
                redirect: false,
                callbackUrl,
            })

            if (result?.error) {
                setError(t('invalidLogin'))
                setIsLoading(false)
            } else {
                window.location.href = callbackUrl
            }
        } catch (err) {
            setError(t('errorOccurred'))
            setIsLoading(false)
        }
    }

    return (
        <div className="relative min-h-screen w-full flex items-center justify-center bg-background overflow-hidden px-4">
            <div className="absolute top-0 left-1/2 -z-10 h-[600px] w-[600px] -translate-x-1/2 rounded-full bg-blue-600/5 blur-[120px] dark:bg-blue-600/10" />
            <div className="absolute bottom-0 right-0 -z-10 h-[400px] w-[400px] rounded-full bg-purple-600/5 blur-[100px] dark:bg-purple-600/10" />

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="w-full max-w-md"
            >
                <div className="glass border border-border rounded-3xl p-8 shadow-2xl overflow-hidden relative dark:glass-dark">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-blue-500 to-transparent opacity-30" />

                    <div className="mb-10 text-center">
                        <h1 className="text-3xl font-bold text-foreground mb-2 tracking-tight">{t('loginTitle')}</h1>
                        <p className="text-muted-foreground">{t('loginSubtitle')}</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        {error && (
                            <motion.div
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="bg-destructive/10 border border-destructive/20 text-destructive px-4 py-3 rounded-xl text-sm text-center space-y-1.5"
                            >
                                <p>{error}</p>
                                <div>
                                    <Link
                                        href="/forgot-password"
                                        className="text-xs text-blue-500 hover:text-blue-400 font-bold inline-flex items-center gap-1.5 underline-offset-4 hover:underline"
                                    >
                                        <KeyRound className="w-3.5 h-3.5" />
                                        {locale === "ru" ? "Забыли пароль? Восстановить" : locale === "en" ? "Forgot password? Reset here" : "Забули пароль? Відновити тут"}
                                    </Link>
                                </div>
                            </motion.div>
                        )}

                        <div className="space-y-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-muted-foreground ml-1" htmlFor="email">
                                    {t('email')}
                                </label>
                                <div className="relative">
                                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground/50" />
                                    <input
                                        id="email"
                                        type="email"
                                        placeholder="name@example.com"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                        className="w-full h-12 bg-muted/30 border border-border rounded-xl pl-12 pr-4 text-foreground placeholder:text-muted-foreground/30 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all dark:bg-white/5"
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <div className="flex items-center justify-between ml-1">
                                    <label className="text-sm font-medium text-muted-foreground" htmlFor="password">
                                        {t('password')}
                                    </label>
                                    <Link
                                        href="/forgot-password"
                                        className="text-xs text-blue-500 hover:text-blue-400 font-semibold transition-colors"
                                    >
                                        {locale === "ru" ? "Забыли пароль?" : locale === "en" ? "Forgot password?" : "Забули пароль?"}
                                    </Link>
                                </div>
                                <div className="relative">
                                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground/50" />
                                    <input
                                        id="password"
                                        type="password"
                                        placeholder="••••••••"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        required
                                        className="w-full h-12 bg-muted/30 border border-border rounded-xl pl-12 pr-4 text-foreground placeholder:text-muted-foreground/30 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all dark:bg-white/5"
                                    />
                                </div>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full h-12 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-600/50 disabled:cursor-not-allowed text-white font-bold rounded-xl transition-all flex items-center justify-center gap-2 group shadow-lg shadow-blue-500/20"
                        >
                            {isLoading ? (
                                <Loader2 className="h-5 w-5 animate-spin" />
                            ) : (
                                <>
                                    {t('loginButton')}
                                    <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                                </>
                            )}
                        </button>
                    </form>
                    <GoogleSignInButton redirectTo={destination} disabled={isLoading} />
                    {authError && (
                        <p role="alert" className="mt-3 text-center text-sm text-destructive">
                            {t(authError === "OAuthAccountNotLinked" ? "oauthAccountExists" : "errorOccurred")}
                        </p>
                    )}

                    <div className="mt-8 pt-8 border-t border-border text-center">
                        <p className="text-muted-foreground text-sm">
                            {t('noAccount')}{" "}
                            <Link href={authLink("/register", destination)} className="text-blue-600 hover:text-blue-500 font-medium transition-colors dark:text-blue-400">
                                {t('createNow')}
                            </Link>
                        </p>
                    </div>
                </div>

                <div className="mt-6 text-center">
                    <Link href="/" className="text-muted-foreground hover:text-foreground text-sm font-medium transition-colors flex items-center justify-center gap-2">
                        {t('backToHome')}
                    </Link>
                </div>
            </motion.div>
        </div>
    )
}
