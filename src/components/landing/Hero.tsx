"use client"

import { motion } from "framer-motion"
import Link from "next/link"
import { ArrowRight, CheckCircle2, Flame, ShieldCheck, Terminal, Sparkles, GitPullRequest } from "lucide-react"
import { useLocale } from "next-intl"

export default function Hero() {
    const locale = useLocale()

    const copy = {
        uk: {
            badge: "53 уроки + Jira-проєкт + Демо-співбесіда — БЕЗКОШТОВНО",
            title1: "Досить дивитись відео.",
            titleHighlight: "Пиши бойовий код",
            title2: "і забирай офер AQA.",
            description:
                "Manual QA застрягають на $800. Automation QA забирають $2500+. Опануй Playwright на TypeScript, Python або C# через 150+ практичних задач, реальну Jira-дошку, рев'ю Senior ментора та симулятор співбесід.",
            primaryCta: "Почати безкоштовно зараз",
            secondaryCta: "Тарифи та програма",
            microCopy: "⚡ Реєстрація за 15 секунд • Картка не потрібна • Миттєвий старт у браузері",
            trust1: "Без нудних лекцій",
            trust2: "Рев'ю живим Senior QA",
            trust3: "Іменний сертифікат",
        },
        en: {
            badge: "53 Lessons + Jira Project + Mock Interview — FREE DEMO",
            title1: "Stop Watching Tutorials.",
            titleHighlight: "Write Production Code",
            title2: "& Land Your AQA Offer.",
            description:
                "Master Playwright in TypeScript, Python, or C# through 150+ hands-on browser challenges, real Jira agile sprints, Senior QA mentor code reviews, and technical interview simulations.",
            primaryCta: "Start Free Demo Now",
            secondaryCta: "View Plans",
            microCopy: "⚡ 15-second signup • No credit card required • Instant browser IDE",
            trust1: "Zero boring lectures",
            trust2: "Live Senior QA review",
            trust3: "Verified certificate",
        },
        ru: {
            badge: "53 урока + Jira-проект + Демо-собеседование — БЕСПЛАТНО",
            title1: "Хватит смотреть видео.",
            titleHighlight: "Пиши боевой код",
            title2: "и забирай оффер AQA.",
            description:
                "Manual QA застревают на $800. Automation QA забирают $2500+. Освой Playwright на TypeScript, Python или C# через 150+ практических задач, реальную Jira-доску, ревью Senior ментора и симулятор собеседований.",
            primaryCta: "Начать бесплатно сейчас",
            secondaryCta: "Тарифы и программа",
            microCopy: "⚡ Регистрация за 15 секунд • Карта не нужна • Мгновенный старт в браузере",
            trust1: "Без скучных лекций",
            trust2: "Ревью живым Senior QA",
            trust3: "Именной сертификат",
        },
    }[locale === "en" ? "en" : locale === "ru" ? "ru" : "uk"]

    return (
        <section className="relative overflow-hidden pt-24 pb-16 lg:pt-32 lg:pb-24 bg-[#020617] min-h-[88vh] flex items-center">
            {/* Brutal Grid + Radial Spotlight */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff08_1px,transparent_1px),linear-gradient(to_bottom,#ffffff08_1px,transparent_1px)] bg-[size:32px_32px] [mask-image:radial-gradient(ellipse_75%_60%_at_50%_0%,#000_70%,transparent_100%)] -z-20" />
            <div className="absolute -top-24 left-1/4 -z-10 h-[520px] w-[520px] rounded-full bg-blue-600/25 blur-[140px]" />
            <div className="absolute top-1/3 right-0 -z-10 h-[440px] w-[440px] rounded-full bg-indigo-600/20 blur-[130px]" />

            <div className="container mx-auto px-4 max-w-7xl">
                <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-10">
                    {/* Left Copy */}
                    <motion.div
                        initial={{ opacity: 0, y: 24 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                        className="flex-1 text-center lg:text-left"
                    >
                        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-amber-500/40 bg-amber-500/10 px-4 py-1.5 text-xs sm:text-sm font-black tracking-wide text-amber-300 shadow-lg shadow-amber-500/10">
                            <Flame className="w-4 h-4 text-amber-400 animate-pulse flex-shrink-0" />
                            <span>{copy.badge}</span>
                        </div>

                        <h1 className="mb-6 text-4xl sm:text-5xl lg:text-6xl xl:text-[4rem] font-black tracking-tight text-white leading-[1.06]">
                            {copy.title1} <br className="hidden sm:block" />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-cyan-300 to-indigo-400">
                                {copy.titleHighlight}
                            </span>{" "}
                            <br className="hidden sm:block" />
                            {copy.title2}
                        </h1>

                        <p className="mx-auto lg:mx-0 mb-8 max-w-2xl text-base sm:text-lg lg:text-xl text-slate-300 leading-relaxed font-medium">
                            {copy.description}
                        </p>

                        {/* CTA Group */}
                        <div className="flex flex-col sm:flex-row items-center lg:items-start justify-center lg:justify-start gap-4 mb-4">
                            <Link
                                href="/register"
                                className="w-full sm:w-auto group relative inline-flex h-14 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-r from-blue-600 via-blue-500 to-indigo-600 px-8 text-base sm:text-lg font-black text-white shadow-[0_0_35px_-5px_rgba(37,99,235,0.75)] transition-all hover:scale-[1.02] hover:shadow-[0_0_50px_-5px_rgba(37,99,235,0.9)] active:scale-95"
                            >
                                <span className="relative z-10">{copy.primaryCta}</span>
                                <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1 relative z-10" />
                            </Link>

                            <Link
                                href="/pricing"
                                className="w-full sm:w-auto inline-flex h-14 items-center justify-center rounded-2xl border border-white/15 bg-white/[0.04] hover:bg-white/[0.09] px-7 text-base font-bold text-slate-200 hover:text-white transition-all active:scale-95"
                            >
                                {copy.secondaryCta}
                            </Link>
                        </div>

                        <p className="text-xs text-slate-400 font-semibold mb-8">
                            {copy.microCopy}
                        </p>

                        {/* Trust Badges */}
                        <div className="flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-2 text-xs font-bold text-slate-300">
                            <span className="flex items-center gap-1.5">
                                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                                {copy.trust1}
                            </span>
                            <span className="flex items-center gap-1.5">
                                <ShieldCheck className="w-4 h-4 text-blue-400" />
                                {copy.trust2}
                            </span>
                            <span className="flex items-center gap-1.5">
                                <Sparkles className="w-4 h-4 text-amber-400" />
                                {copy.trust3}
                            </span>
                        </div>
                    </motion.div>

                    {/* Right Interactive Product Showcase Card */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.94, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        transition={{ duration: 0.7, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
                        className="flex-1 w-full min-w-0 max-w-xl lg:max-w-none relative"
                    >
                        <div className="relative rounded-3xl border border-white/15 bg-[#0B1120]/90 backdrop-blur-2xl shadow-2xl shadow-blue-950/50 overflow-hidden">
                            {/* Top IDE Bar */}
                            <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 bg-white/[0.03]">
                                <div className="flex items-center gap-2">
                                    <div className="flex gap-1.5">
                                        <div className="w-3 h-3 rounded-full bg-red-500/80" />
                                        <div className="w-3 h-3 rounded-full bg-amber-500/80" />
                                        <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
                                    </div>
                                    <span className="ml-2 text-xs font-mono text-slate-400 flex items-center gap-1.5">
                                        <Terminal className="w-3.5 h-3.5 text-blue-400" />
                                        checkout.spec.ts
                                    </span>
                                </div>
                                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-[10px] font-black uppercase tracking-wider">
                                    ● Live Runner
                                </span>
                            </div>

                            {/* Code Content */}
                            <div className="p-5 font-mono text-xs sm:text-sm leading-relaxed text-left overflow-x-auto bg-[#030712]/70">
                                <div className="text-purple-400">
                                    import <span className="text-white">{"{ test, expect }"}</span> from <span className="text-emerald-400">&apos;@playwright/test&apos;</span>;
                                </div>
                                <div className="mt-3 text-blue-400">
                                    test<span className="text-white">(</span><span className="text-emerald-400">&apos;E2E: Checkout &amp; Payment Flow&apos;</span><span className="text-white">, </span><span className="text-purple-400">async</span><span className="text-white"> ({"{ page }"}) =&gt; {"{"}</span>
                                </div>
                                <div className="pl-5 text-slate-300">
                                    <span className="text-purple-400">await</span> page.<span className="text-cyan-300">goto</span>(<span className="text-emerald-400">&apos;/checkout&apos;</span>);
                                </div>
                                <div className="pl-5 text-slate-300">
                                    <span className="text-purple-400">await</span> page.<span className="text-cyan-300">getByRole</span>(<span className="text-emerald-400">&apos;button&apos;</span>, {"{ name: "}<span className="text-emerald-400">&apos;Pay Now&apos;</span>{" }"}).<span className="text-cyan-300">click</span>();
                                </div>
                                <div className="pl-5 text-slate-300">
                                    <span className="text-purple-400">await</span> <span className="text-yellow-300">expect</span>(page.<span className="text-cyan-300">getByText</span>(<span className="text-emerald-400">&apos;Order Confirmed&apos;</span>)).<span className="text-cyan-300">toBeVisible</span>();
                                </div>
                                <div className="text-white">{"});"}</div>
                            </div>

                            {/* Terminal + Mentor Review Footer */}
                            <div className="p-4 border-t border-white/10 bg-white/[0.02] space-y-2.5">
                                <div className="flex items-center justify-between text-xs font-mono">
                                    <span className="text-emerald-400 font-bold flex items-center gap-1.5">
                                        <CheckCircle2 className="w-4 h-4" />
                                        1 passed (1.4s) • Chromium
                                    </span>
                                    <span className="text-slate-500">0 flaky retries</span>
                                </div>
                                <div className="p-3 rounded-2xl bg-gradient-to-r from-emerald-500/10 to-blue-500/10 border border-emerald-500/25 flex items-center justify-between gap-3">
                                    <div className="flex items-center gap-2.5">
                                        <div className="w-8 h-8 rounded-xl bg-emerald-500/20 flex items-center justify-center text-emerald-400 flex-shrink-0">
                                            <GitPullRequest className="w-4 h-4" />
                                        </div>
                                        <div>
                                            <p className="text-xs font-black text-white">Senior Mentor Review: Approved ✓</p>
                                            <p className="text-[11px] text-slate-300">«Чистий POM, надійні user-facing локатори»</p>
                                        </div>
                                    </div>
                                    <span className="px-2 py-1 rounded-lg bg-emerald-500 text-slate-950 text-[10px] font-black uppercase">
                                        +150 XP
                                    </span>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </div>
        </section>
    )
}
