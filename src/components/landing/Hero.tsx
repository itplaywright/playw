"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import Link from "next/link"
import { ArrowRight, CheckCircle2, Flame, ShieldCheck, Terminal, Sparkles, GitPullRequest, FileCode2 } from "lucide-react"
import { useLocale } from "next-intl"

type HeroTab = "fixture" | "pom" | "network"

export default function Hero() {
    const locale = useLocale()
    const [activeTab, setActiveTab] = useState<HeroTab>("fixture")

    const copy = {
        uk: {
            badge: "23 уроки + 2 задачі Jira + Демо-співбесіда — БЕЗКОШТОВНО",
            title1: "Досить писати іграшкові тести.",
            titleHighlight: "Будуй Senior-архітектуру",
            title2: "на Playwright впевнено.",
            description:
                "Custom Fixtures, Page/Component Object Model, StorageState-авторизація, перехоплення мережі, API+UI гібриди та CI/CD шардинг. 150+ практичних задач, реалістична Jira-дошка та рев'ю коду від практикуючого Senior Automation QA.",
            primaryCta: "Почати безкоштовне Demo",
            secondaryCta: "Тарифи та програма",
            microCopy: "⚡ Реєстрація за 15 секунд • Картка не потрібна • Миттєвий старт у браузері",
            trust1: "Без waitForTimeout() і хардкоду",
            trust2: "Рев'ю живим Senior QA",
            trust3: "Іменний сертифікат",
        },
        en: {
            badge: "23 Lessons + 2 Jira Tasks + Mock Interview — FREE DEMO",
            title1: "Stop Writing Toy Selectors.",
            titleHighlight: "Build Senior Architecture",
            title2: "in Playwright With Confidence.",
            description:
                "Custom Fixtures, Page/Component Object Model, StorageState auth reuse, network interception, hybrid API+UI suites, and CI/CD sharding. 150+ practical challenges, realistic Jira sprints, and Senior QA code reviews.",
            primaryCta: "Start Free Demo",
            secondaryCta: "View Plans",
            microCopy: "⚡ 15-second signup • No credit card required • Instant browser IDE",
            trust1: "Zero waitForTimeout() hacks",
            trust2: "Live Senior QA review",
            trust3: "Verified certificate",
        },
        ru: {
            badge: "23 урока + 2 задачи Jira + Демо-собеседование — БЕСПЛАТНО",
            title1: "Хватит писать игрушечные тесты.",
            titleHighlight: "Строй Senior-архитектуру",
            title2: "на Playwright уверенно.",
            description:
                "Custom Fixtures, Page/Component Object Model, StorageState-авторизация, перехват сети, API+UI гибриды и CI/CD шардинг. 150+ практических задач, реалистичная Jira-дошка и ревью кода от практикующего Senior Automation QA.",
            primaryCta: "Начать бесплатное Demo",
            secondaryCta: "Тарифы и программа",
            microCopy: "⚡ Регистрация за 15 секунд • Карта не нужна • Мгновенный старт в браузере",
            trust1: "Без waitForTimeout() и костылей",
            trust2: "Ревью живым Senior QA",
            trust3: "Именной сертификат",
        },
    }[locale === "en" ? "en" : locale === "ru" ? "ru" : "uk"]

    const tabs: { id: HeroTab; label: string }[] = [
        { id: "fixture", label: "auth.fixture.ts" },
        { id: "pom", label: "CheckoutPage.ts" },
        { id: "network", label: "payment.spec.ts" },
    ]

    return (
        <section className="relative overflow-hidden pt-24 pb-16 lg:pt-28 lg:pb-24 bg-[#020617] min-h-[88vh] flex items-center">
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff08_1px,transparent_1px),linear-gradient(to_bottom,#ffffff08_1px,transparent_1px)] bg-[size:32px_32px] [mask-image:radial-gradient(ellipse_75%_60%_at_50%_0%,#000_70%,transparent_100%)] -z-20" />
            <div className="absolute -top-24 left-1/4 -z-10 h-[520px] w-[520px] rounded-full bg-blue-600/25 blur-[140px]" />
            <div className="absolute top-1/3 right-0 -z-10 h-[440px] w-[440px] rounded-full bg-indigo-600/20 blur-[130px]" />

            <div className="container mx-auto px-4 max-w-7xl">
                <div className="flex flex-col lg:flex-row items-center gap-10 lg:gap-10">
                    {/* Left Copy */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.55 }}
                        className="flex-1 text-center lg:text-left min-w-0"
                    >
                        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-amber-500/40 bg-amber-500/10 px-4 py-1.5 text-xs sm:text-sm font-black tracking-wide text-amber-300 shadow-lg shadow-amber-500/10">
                            <Flame className="w-4 h-4 text-amber-400 animate-pulse flex-shrink-0" />
                            <span>{copy.badge}</span>
                        </div>

                        <h1 className="mb-6 text-3xl sm:text-5xl lg:text-[3.4rem] xl:text-[3.75rem] font-black tracking-tight text-white leading-[1.08]">
                            {copy.title1} <br className="hidden sm:block" />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-cyan-300 to-indigo-400">
                                {copy.titleHighlight}
                            </span>{" "}
                            <br className="hidden sm:block" />
                            {copy.title2}
                        </h1>

                        <p className="mx-auto lg:mx-0 mb-8 max-w-2xl text-sm sm:text-base lg:text-lg text-slate-300 leading-relaxed font-medium">
                            {copy.description}
                        </p>

                        <div className="flex flex-col sm:flex-row items-center lg:items-start justify-center lg:justify-start gap-4 mb-4">
                            <Link
                                href="/register"
                                className="w-full sm:w-auto group relative inline-flex h-14 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-r from-blue-600 via-blue-500 to-indigo-600 px-8 text-base font-black text-white shadow-[0_0_35px_-5px_rgba(37,99,235,0.75)] transition-all hover:scale-[1.02] hover:shadow-[0_0_50px_-5px_rgba(37,99,235,0.9)] active:scale-95"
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

                        <p className="text-xs text-slate-400 font-semibold mb-7">
                            {copy.microCopy}
                        </p>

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

                    {/* Right Senior Engineering IDE */}
                    <motion.div
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.1 }}
                        className="flex-1 w-full min-w-0 max-w-2xl lg:max-w-none"
                    >
                        <div className="rounded-3xl border border-white/15 bg-[#0B1120]/95 backdrop-blur-2xl shadow-2xl shadow-blue-950/60 overflow-hidden">
                            {/* IDE Top Tabs */}
                            <div className="flex items-center justify-between px-3 sm:px-4 pt-3 pb-0 border-b border-white/10 bg-white/[0.03] gap-2 overflow-x-auto">
                                <div className="flex items-center gap-1.5">
                                    <div className="hidden sm:flex gap-1.5 mr-3 pb-3">
                                        <div className="w-2.5 h-2.5 rounded-full bg-red-500/80" />
                                        <div className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
                                        <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
                                    </div>
                                    {tabs.map((tab) => (
                                        <button
                                            key={tab.id}
                                            type="button"
                                            onClick={() => setActiveTab(tab.id)}
                                            className={`px-3 py-2.5 text-[11px] font-mono font-bold border-b-2 transition-all flex items-center gap-1.5 whitespace-nowrap ${
                                                activeTab === tab.id
                                                    ? "border-blue-500 text-blue-400 bg-blue-500/5 rounded-t-lg"
                                                    : "border-transparent text-slate-400 hover:text-white"
                                            }`}
                                        >
                                            <FileCode2 className="w-3.5 h-3.5" />
                                            <span>{tab.label}</span>
                                        </button>
                                    ))}
                                </div>
                                <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 mb-2 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-[10px] font-black uppercase tracking-wider shrink-0">
                                    <Terminal className="w-3 h-3" />
                                    TS Strict
                                </span>
                            </div>

                            {/* Senior Code Content */}
                            <div className="p-4 sm:p-5 font-mono text-[11px] sm:text-xs leading-relaxed text-left overflow-x-auto bg-[#030712]/80 min-h-[275px]">
                                {activeTab === "fixture" && (
                                    <pre className="text-slate-200">
<code><span className="text-purple-400">import</span> {"{ test as base, APIRequestContext }"} <span className="text-purple-400">from</span> <span className="text-emerald-400">&apos;@playwright/test&apos;</span>;{"\n"}
<span className="text-purple-400">import</span> {"{ CheckoutPage }"} <span className="text-purple-400">from</span> <span className="text-emerald-400">&apos;../pages/CheckoutPage&apos;</span>;{"\n\n"}
<span className="text-purple-400">type</span> <span className="text-cyan-300">AppFixtures</span> = {"{"}{"\n"}
{"  "}checkoutPage: <span className="text-cyan-300">CheckoutPage</span>;{"\n"}
{"  "}seededOrderId: <span className="text-cyan-300">string</span>;{"\n"}
{"}"};{"\n\n"}
<span className="text-purple-400">export const</span> test = base.<span className="text-blue-400">extend</span>&lt;<span className="text-cyan-300">AppFixtures</span>&gt;({"{"}{"\n"}
{"  "}seededOrderId: <span className="text-purple-400">async</span> ({"{ request }"}, use) =&gt; {"{"}{"\n"}
{"    "}<span className="text-purple-400">const</span> res = <span className="text-purple-400">await</span> request.<span className="text-blue-400">post</span>(<span className="text-emerald-400">&apos;/api/v1/orders&apos;</span>, {"{ data: { sku: 'PRO-01' } }"});{"\n"}
{"    "}<span className="text-purple-400">const</span> {"{ orderId }"} = <span className="text-purple-400">await</span> res.<span className="text-blue-400">json</span>();{"\n"}
{"    "}<span className="text-purple-400">await</span> <span className="text-blue-400">use</span>(orderId); <span className="text-slate-500">// inject into test</span>{"\n"}
{"    "}<span className="text-purple-400">await</span> request.<span className="text-blue-400">delete</span>(<span className="text-emerald-400">{"`/api/v1/orders/${orderId}`"}</span>); <span className="text-slate-500">// auto-cleanup</span>{"\n"}
{"  }"},{"\n"}
{"  "}checkoutPage: <span className="text-purple-400">async</span> ({"{ page }"}, use) =&gt; <span className="text-purple-400">await</span> <span className="text-blue-400">use</span>(<span className="text-purple-400">new</span> <span className="text-cyan-300">CheckoutPage</span>(page)),{"\n"}
{"}"});</code>
                                    </pre>
                                )}

                                {activeTab === "pom" && (
                                    <pre className="text-slate-200">
<code><span className="text-purple-400">export class</span> <span className="text-cyan-300">CheckoutPage</span> {"{"}{"\n"}
{"  "}<span className="text-purple-400">private readonly</span> payBtn = <span className="text-purple-400">this</span>.page.<span className="text-blue-400">getByRole</span>(<span className="text-emerald-400">&apos;button&apos;</span>, {"{ name: /pay/i }"});{"\n"}
{"  "}<span className="text-purple-400">private readonly</span> statusBadge = <span className="text-purple-400">this</span>.page.<span className="text-blue-400">getByTestId</span>(<span className="text-emerald-400">&apos;order-status&apos;</span>);{"\n\n"}
{"  "}<span className="text-purple-400">constructor</span>(<span className="text-purple-400">private readonly</span> page: <span className="text-cyan-300">Page</span>) {"{}"}{"\n\n"}
{"  "}<span className="text-purple-400">async</span> <span className="text-blue-400">confirmPaymentAndWait</span>(orderId: <span className="text-cyan-300">string</span>): <span className="text-cyan-300">Promise</span>&lt;<span className="text-cyan-300">void</span>&gt; {"{"}{"\n"}
{"    "}<span className="text-purple-400">await</span> test.<span className="text-blue-400">step</span>(<span className="text-emerald-400">{"`Confirm payment for ${orderId}`"}</span>, <span className="text-purple-400">async</span> () =&gt; {"{"}{"\n"}
{"      "}<span className="text-purple-400">const</span> [res] = <span className="text-purple-400">await</span> Promise.<span className="text-blue-400">all</span>([{"\n"}
{"        "}<span className="text-purple-400">this</span>.page.<span className="text-blue-400">waitForResponse</span>(r =&gt; r.<span className="text-blue-400">url</span>().<span className="text-blue-400">includes</span>(<span className="text-emerald-400">&apos;/payments/confirm&apos;</span>) &amp;&amp; r.<span className="text-blue-400">status</span>() === <span className="text-amber-300">200</span>),{"\n"}
{"        "}<span className="text-purple-400">this</span>.payBtn.<span className="text-blue-400">click</span>(),{"\n"}
{"      "}]);{"\n"}
{"      "}<span className="text-blue-400">expect</span>(res.<span className="text-blue-400">ok</span>()).<span className="text-blue-400">toBeTruthy</span>();{"\n"}
{"      "}<span className="text-purple-400">await</span> <span className="text-blue-400">expect</span>(<span className="text-purple-400">this</span>.statusBadge).<span className="text-blue-400">toHaveText</span>(<span className="text-emerald-400">&apos;PAID&apos;</span>);{"\n"}
{"    "}{"}"});{"\n"}
{"  }"}{"\n"}
{"}"}</code>
                                    </pre>
                                )}

                                {activeTab === "network" && (
                                    <pre className="text-slate-200">
<code><span className="text-blue-400">test</span>(<span className="text-emerald-400">&apos;recovers gracefully from 503 gateway timeout&apos;</span>, <span className="text-purple-400">async</span> ({"{ page, checkoutPage, seededOrderId }"}) =&gt; {"{"}{"\n"}
{"  "}<span className="text-purple-400">let</span> attempt = <span className="text-amber-300">0</span>;{"\n"}
{"  "}<span className="text-purple-400">await</span> page.<span className="text-blue-400">route</span>(<span className="text-emerald-400">&apos;**/api/v1/payments/confirm&apos;</span>, <span className="text-purple-400">async</span> (route) =&gt; {"{"}{"\n"}
{"    "}attempt++;{"\n"}
{"    "}<span className="text-purple-400">if</span> (attempt === <span className="text-amber-300">1</span>) {"{"}{"\n"}
{"      "}<span className="text-purple-400">return</span> route.<span className="text-blue-400">fulfill</span>({"{"} status: <span className="text-amber-300">503</span>, json: {"{ error: 'Gateway Busy' }"} {"}"});{"\n"}
{"    "}{"}"}{"\n"}
{"    "}<span className="text-purple-400">return</span> route.<span className="text-blue-400">continue</span>();{"\n"}
{"  "}{"}"});{"\n\n"}
{"  "}<span className="text-purple-400">await</span> page.<span className="text-blue-400">goto</span>(<span className="text-emerald-400">{"`/checkout/${seededOrderId}`"}</span>);{"\n"}
{"  "}<span className="text-purple-400">await</span> checkoutPage.<span className="text-blue-400">confirmPaymentAndWait</span>(seededOrderId);{"\n"}
{"  "}<span className="text-blue-400">expect</span>(attempt).<span className="text-blue-400">toBe</span>(<span className="text-amber-300">2</span>);{"\n"}
{"}"});</code>
                                    </pre>
                                )}
                            </div>

                            {/* Senior Review Footer */}
                            <div className="p-4 border-t border-white/10 bg-white/[0.02] space-y-2.5">
                                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                                    <span className="text-emerald-400 font-bold flex items-center gap-1.5">
                                        <CheckCircle2 className="w-4 h-4" />
                                        4 workers • 3 passed (1.8s) • Chromium + WebKit
                                    </span>
                                    <span className="text-slate-500">trace: retain-on-failure</span>
                                </div>
                                <div className="p-3 rounded-2xl bg-gradient-to-r from-emerald-500/10 to-blue-500/10 border border-emerald-500/25 flex items-center justify-between gap-3">
                                    <div className="flex items-center gap-2.5 min-w-0">
                                        <div className="w-8 h-8 rounded-xl bg-emerald-500/20 flex items-center justify-center text-emerald-400 flex-shrink-0">
                                            <GitPullRequest className="w-4 h-4" />
                                        </div>
                                        <div className="min-w-0">
                                            <p className="text-xs font-black text-white truncate">Senior Mentor PR Review: Approved ✓</p>
                                            <p className="text-[11px] text-slate-300 truncate">
                                                {locale === "en"
                                                    ? "“Clean DI via fixture, deterministic API seed + retry route”"
                                                    : locale === "ru"
                                                    ? "«Чистый DI через fixture, детерминированный API seed + retry route»"
                                                    : "«Чистий DI через fixture, детермінований API seed + retry route»"}
                                            </p>
                                        </div>
                                    </div>
                                    <span className="px-2 py-1 rounded-lg bg-emerald-500 text-slate-950 text-[10px] font-black uppercase shrink-0">
                                        PR #42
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
