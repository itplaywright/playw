import Link from "next/link"
import { Github, Twitter, MessageSquare, ShieldCheck, ArrowUpRight } from "lucide-react"
import { getTranslations, getLocale } from "next-intl/server"

export default async function Footer() {
    const t = await getTranslations("LayoutFooter")
    const locale = await getLocale()
    const currentYear = new Date().getFullYear()

    let config: any = {}
    try {
        const baseUrl = process.env.NEXT_PUBLIC_APP_URL || (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000")
        const res = await fetch(`${baseUrl}/api/public/config`, { cache: "no-store" })
        if (res.ok) {
            const data = await res.json()
            config = data.settings || {}
        }
    } catch (e) {
        console.error("Failed to fetch config for footer:", e)
    }

    const desc = config[`footer_desc_${locale}`] || t("desc")
    const platformName = config.header_platform_name || "Playwright Platform"

    const telegram = config.footer_telegram || "https://t.me/playwrightfortestbot"
    const email = config.footer_email || ""
    const github = config.footer_github || ""
    const twitter = config.footer_twitter || ""

    return (
        <footer className="bg-[#020617] border-t border-white/10 pt-14 pb-10 mt-auto text-slate-300">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12">
                    {/* Brand Column */}
                    <div className="space-y-4 sm:col-span-2 lg:col-span-1">
                        <Link href="/" className="inline-flex items-center gap-3 group">
                            <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-600/25">
                                <ShieldCheck className="w-5 h-5 text-white" />
                            </div>
                            <span className="text-lg font-black text-white tracking-tight group-hover:text-blue-400 transition-colors">
                                {platformName}
                            </span>
                        </Link>
                        <p className="text-slate-400 text-sm leading-relaxed max-w-xs">
                            {desc}
                        </p>
                    </div>

                    {/* Platform Column */}
                    <div>
                        <h4 className="text-white font-black mb-4 text-xs uppercase tracking-widest opacity-60">
                            {t("platform")}
                        </h4>
                        <ul className="space-y-3">
                            <li>
                                <Link href="/register" className="text-slate-400 hover:text-white transition-colors text-sm font-medium inline-flex items-center gap-1">
                                    <span>{locale === "en" ? "Free Demo" : locale === "ru" ? "Бесплатное Demo" : "Безкоштовне Demo"}</span>
                                    <ArrowUpRight className="w-3.5 h-3.5 text-blue-400" />
                                </Link>
                            </li>
                            <li>
                                <Link href="/dashboard" className="text-slate-400 hover:text-white transition-colors text-sm font-medium">
                                    {t("courses")}
                                </Link>
                            </li>
                            <li>
                                <Link href="/pricing" className="text-slate-400 hover:text-white transition-colors text-sm font-medium">
                                    {t("pricing")}
                                </Link>
                            </li>
                            <li>
                                <Link href="/activate" className="text-slate-400 hover:text-white transition-colors text-sm font-medium">
                                    {t("activateCode")}
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Support Column */}
                    <div>
                        <h4 className="text-white font-black mb-4 text-xs uppercase tracking-widest opacity-60">
                            {t("support")}
                        </h4>
                        <ul className="space-y-3">
                            {telegram && (
                                <li>
                                    <a
                                        href={telegram}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-slate-400 hover:text-white transition-colors text-sm font-medium inline-flex items-center gap-2"
                                    >
                                        <MessageSquare className="w-4 h-4 text-blue-400" />
                                        <span>{t("telegramBot")}</span>
                                    </a>
                                </li>
                            )}
                            {email && (
                                <li className="text-slate-400 text-sm">
                                    <a href={`mailto:${email}`} className="hover:text-white transition-colors">
                                        {email}
                                    </a>
                                </li>
                            )}
                            <li className="text-slate-500 text-xs">{t("schedule")}</li>
                        </ul>
                    </div>

                    {/* Community & Socials */}
                    <div>
                        <h4 className="text-white font-black mb-4 text-xs uppercase tracking-widest opacity-60">
                            {t("community")}
                        </h4>
                        <div className="flex flex-wrap gap-3">
                            {github && (
                                <a
                                    href={github}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="w-10 h-10 rounded-xl bg-white/5 hover:bg-white/10 flex items-center justify-center text-slate-300 hover:text-white transition-all border border-white/10"
                                >
                                    <Github className="w-5 h-5" />
                                </a>
                            )}
                            {twitter && (
                                <a
                                    href={twitter}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="w-10 h-10 rounded-xl bg-white/5 hover:bg-white/10 flex items-center justify-center text-slate-300 hover:text-white transition-all border border-white/10"
                                >
                                    <Twitter className="w-5 h-5" />
                                </a>
                            )}
                            {telegram && (
                                <a
                                    href={telegram}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="px-3.5 h-10 rounded-xl bg-blue-500/10 hover:bg-blue-500/20 inline-flex items-center gap-2 text-blue-400 hover:text-blue-300 transition-all border border-blue-500/25 text-xs font-bold"
                                >
                                    <MessageSquare className="w-4 h-4 shrink-0" />
                                    <span>{locale === "en" ? "Telegram Community" : locale === "ru" ? "Telegram-сообщество" : "Telegram-спільнота"}</span>
                                </a>
                            )}
                        </div>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
                    <div className="text-slate-500 text-[11px] font-bold uppercase tracking-widest">
                        &copy; {currentYear} {platformName}. {t("rights")}
                    </div>
                    <div className="flex flex-wrap justify-center gap-6 text-[11px] text-slate-400 uppercase tracking-widest font-bold">
                        <Link href="/legal/policies" className="hover:text-white transition-colors">POLICIES</Link>
                        <Link href="/legal/terms" className="hover:text-white transition-colors">TERMS</Link>
                        <Link href="/legal/privacy" className="hover:text-white transition-colors">PRIVACY</Link>
                    </div>
                </div>
            </div>
        </footer>
    )
}
