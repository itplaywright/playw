import { ArrowRight, MessageSquare, ShieldCheck } from "lucide-react"
import { getLocale, getTranslations } from "next-intl/server"
import { Link } from "@/i18n/routing"
import { db } from "@/db"
import { settings } from "@/db/schema"
import { inArray } from "drizzle-orm"

const navLink = "inline-flex min-h-10 w-fit items-center rounded-sm text-sm text-slate-300 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-400"
const heading = "mb-1 text-sm font-semibold text-white"

export default async function Footer({ signedIn = false }: { signedIn?: boolean }) {
    const t = await getTranslations("LayoutFooter")
    const locale = await getLocale()
    let config: Record<string, string | null> = {}

    try {
        const footerSettings = await db.select({ key: settings.key, value: settings.value })
            .from(settings)
            .where(inArray(settings.key, ["header_platform_name", "footer_telegram", "footer_email"]))
        config = Object.fromEntries(footerSettings.map(({ key, value }) => [key, value]))
    } catch (error) {
        console.error("Failed to load footer settings:", error)
    }

    const platform = config.header_platform_name || "Playwright Platform"
    const telegram = config.footer_telegram || "https://t.me/playwrightfortestbot"
    const email = config.footer_email

    return (
        <footer className="mt-auto border-t border-slate-800 bg-slate-950 text-slate-300">
            <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:py-10 lg:px-12">
                <div className="grid grid-cols-2 gap-x-4 gap-y-6 min-[375px]:gap-x-6 md:grid-cols-[1.4fr_1fr_1fr] lg:grid-cols-[1.6fr_1fr_1fr_1.1fr]">
                    <div className="col-span-2 border-b border-slate-800 pb-6 md:col-span-1 md:border-0 md:pb-0 md:pr-4">
                        <Link href="/" className="group inline-flex items-center gap-2.5 rounded-md text-lg font-bold tracking-tight text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-400">
                            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-blue-600 transition-colors group-hover:bg-blue-500">
                                <ShieldCheck aria-hidden="true" className="size-5" />
                            </span>
                            {platform}
                        </Link>
                        <p className="mt-3 max-w-xs text-sm leading-relaxed text-slate-400">
                            {config[`footer_desc_${locale}`] || t("desc")}
                        </p>
                        <Link
                            href={signedIn ? "/dashboard" : "/register"}
                            className="mt-4 inline-flex min-h-11 w-full items-center justify-between gap-3 rounded-lg border border-blue-400/30 bg-blue-500/10 px-3.5 text-sm font-semibold text-blue-200 transition-colors hover:bg-blue-500/20 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-400 sm:w-fit"
                        >
                            {t(signedIn ? "continueLearning" : "freeDemo")}
                            <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
                        </Link>
                    </div>

                    <nav aria-label={t("learning")}>
                        <h2 className={heading}>{t("learning")}</h2>
                        <ul>
                            <li><Link href="/dashboard" className={navLink}>{t("courses")}</Link></li>
                            <li><Link href="/projects" className={navLink}>{t("projects")}</Link></li>
                            <li><Link href="/interview" className={navLink}>{t("interviews")}</Link></li>
                        </ul>
                    </nav>

                    <nav aria-label={t("platform")}>
                        <h2 className={heading}>{t("platform")}</h2>
                        <ul>
                            <li><Link href="/pricing" className={navLink}>{t("pricing")}</Link></li>
                            <li><Link href="/verify/sample" className={navLink}>{t("sampleCertificate")}</Link></li>
                            <li><Link href="/activate" className={navLink}>{t("activateCode")}</Link></li>
                        </ul>
                    </nav>

                    <div className="col-span-2 border-t border-slate-800 pt-5 lg:col-span-1 lg:min-w-0 lg:border-0 lg:pt-0">
                        <h2 className={heading}>{t("support")}</h2>
                        <ul>
                            <li>
                                <a href={telegram} target="_blank" rel="noopener noreferrer" className={navLink + " gap-2"}>
                                    <MessageSquare aria-hidden="true" className="size-4 shrink-0 text-blue-400" />
                                    {t("telegramBot")}
                                </a>
                            </li>
                            {email && (
                                <li><a href={`mailto:${email}`} className={navLink + " max-w-full break-all"}>{email}</a></li>
                            )}
                        </ul>
                    </div>
                </div>

                <div className="mt-6 flex flex-col gap-2 border-t border-slate-800 pt-4 md:flex-row md:items-center md:justify-between">
                    <p className="text-xs text-slate-400">© {new Date().getFullYear()} {platform}</p>
                    <nav aria-label={t("legal")} className="flex flex-wrap gap-x-4">
                        <Link href="/legal/policies" className={navLink + " text-xs"}>{t("policies")}</Link>
                        <Link href="/legal/terms" className={navLink + " text-xs"}>{t("terms")}</Link>
                        <Link href="/legal/privacy" className={navLink + " text-xs"}>{t("privacy")}</Link>
                    </nav>
                </div>
            </div>
        </footer>
    )
}
