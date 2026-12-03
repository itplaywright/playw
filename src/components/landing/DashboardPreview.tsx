"use client"

import { motion } from "framer-motion"
import { GitPullRequest, CheckCircle2, FolderKanban, ShieldCheck, Terminal } from "lucide-react"
import { useLocale } from "next-intl"

export default function DashboardPreview() {
    const locale = useLocale()

    const title = locale === "en"
        ? "Inside the Platform: Realistic Jira + Senior PR Review"
        : locale === "ru"
        ? "Внутри платформы: реалистичная Jira + PR ревью ментора"
        : "Усередині платформи: реалістична Jira + PR рев'ю ментора"

    const bullets = locale === "en"
        ? [
            { icon: FolderKanban, title: "Realistic Jira Boards", desc: "Pick user stories, read acceptance criteria, and write E2E & API tests against training web apps.", color: "text-blue-400 bg-blue-500/10 border-blue-500/25" },
            { icon: GitPullRequest, title: "Pull Request Code Review", desc: "Submit your GitHub PR or code. A Senior QA audits your fixtures, selectors, and architecture.", color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/25" },
            { icon: ShieldCheck, title: "Verified Portfolio & Certificate", desc: "Every approved task builds your real lines-of-code portfolio and unlocks tiered certification.", color: "text-purple-400 bg-purple-500/10 border-purple-500/25" },
        ]
        : locale === "ru"
        ? [
            { icon: FolderKanban, title: "Реалистичные Jira-доски", desc: "Берешь тикеты с Acceptance Criteria и пишешь E2E/API автотесты для учебных веб-приложений.", color: "text-blue-400 bg-blue-500/10 border-blue-500/25" },
            { icon: GitPullRequest, title: "Код-ревью Pull Request", desc: "Отправляешь GitHub PR ментору. Senior QA проверяет фикстуры, локаторы, изоляцию и дает детальный разбор.", color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/25" },
            { icon: ShieldCheck, title: "Портфолио и сертификация", desc: "Каждая принятая задача формирует твое подтвержденное GitHub-портфолио и открывает сертификат.", color: "text-purple-400 bg-purple-500/10 border-purple-500/25" },
        ]
        : [
            { icon: FolderKanban, title: "Реалістичні Jira-дошки", desc: "Береш тікети з Acceptance Criteria та пишеш E2E/API автотести для навчальних веб-застосунків.", color: "text-blue-400 bg-blue-500/10 border-blue-500/25" },
            { icon: GitPullRequest, title: "Код-рев'ю Pull Request", desc: "Надсилаєш GitHub PR ментору. Senior QA перевіряє фікстури, локатори, ізоляцію та дає детальний розбір.", color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/25" },
            { icon: ShieldCheck, title: "Портфоліо та сертифікація", desc: "Кожна прийнята задача формує твоє підтверджене GitHub-портфоліо та відкриває сертифікат.", color: "text-purple-400 bg-purple-500/10 border-purple-500/25" },
        ]

    return (
        <section className="py-20 bg-[#020617] border-b border-white/5 overflow-hidden">
            <div className="container mx-auto px-4 max-w-6xl">
                <div className="flex flex-col lg:flex-row items-center gap-12">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="lg:w-1/2 w-full"
                    >
                        <div className="inline-flex items-center rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-xs font-black uppercase tracking-wider text-blue-400 mb-5">
                            <Terminal className="mr-2 h-3.5 w-3.5" />
                            <span>Production Workflow</span>
                        </div>
                        <h2 className="text-3xl sm:text-4xl font-black text-white mb-8 tracking-tight">{title}</h2>
                        <ul className="space-y-6">
                            {bullets.map((b, i) => {
                                const Icon = b.icon
                                return (
                                    <li key={i} className="flex items-start gap-4">
                                        <div className={`h-11 w-11 rounded-xl border flex items-center justify-center shrink-0 ${b.color}`}>
                                            <Icon className="h-5 w-5" />
                                        </div>
                                        <div>
                                            <h4 className="text-base sm:text-lg font-black text-white mb-1">{b.title}</h4>
                                            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">{b.desc}</p>
                                        </div>
                                    </li>
                                )
                            })}
                        </ul>
                    </motion.div>

                    {/* Realistic Jira + PR Review Card */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="lg:w-1/2 w-full min-w-0"
                    >
                        <div className="rounded-3xl border border-white/15 bg-[#0B1120]/95 p-5 sm:p-7 shadow-2xl space-y-5">
                            {/* Ticket Header */}
                            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-white/10">
                                <div className="flex items-center gap-2">
                                    <span className="px-2 py-0.5 rounded bg-red-500/15 border border-red-500/30 text-red-400 text-[10px] font-black uppercase">
                                        CRITICAL
                                    </span>
                                    <span className="px-2 py-0.5 rounded bg-blue-500/15 border border-blue-500/30 text-blue-300 text-[10px] font-bold">
                                        TS • POM • Auth
                                    </span>
                                    <span className="text-xs font-mono text-slate-500">#83</span>
                                </div>
                                <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-[10px] font-black uppercase">
                                    Done ✓
                                </span>
                            </div>

                            <div>
                                <h3 className="text-white font-black text-base sm:text-lg mb-2">
                                    [TypeScript] Implement BasePage &amp; Custom StorageState Fixtures
                                </h3>
                                <p className="text-xs text-slate-400 leading-relaxed">
                                    Acceptance Criteria: Eliminate duplicate login flows across 4 parallel workers, wrap API seeding in <code className="text-blue-300">test.extend()</code>, and attach trace on failure.
                                </p>
                            </div>

                            {/* PR Diff / Mentor Comment */}
                            <div className="rounded-2xl bg-[#030712] border border-white/10 p-4 space-y-2.5 font-mono text-[11px]">
                                <div className="flex items-center justify-between text-slate-400">
                                    <span className="flex items-center gap-1.5 text-emerald-400 font-bold">
                                        <CheckCircle2 className="w-3.5 h-3.5" />
                                        CI Checks: 24/24 passed (18.2s)
                                    </span>
                                    <span>4 shards</span>
                                </div>
                                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-slate-200 font-sans text-xs leading-relaxed">
                                    <span className="text-[10px] font-black uppercase tracking-wider text-emerald-400 block mb-1">
                                        💬 Senior QA Mentor Feedback
                                    </span>
                                    {locale === "en" ? (
                                        <>“Great worker isolation via <code className="text-emerald-300">workerStorageState</code> and clean teardown cleanup. Added to portfolio!”</>
                                    ) : locale === "ru" ? (
                                        <>«Отличная изоляция воркеров через <code className="text-emerald-300">workerStorageState</code> и корректный cleanup. Зачтено в портфолио!»</>
                                    ) : (
                                        <>«Відмінна ізоляція воркерів через <code className="text-emerald-300">workerStorageState</code> і коректний cleanup у <code className="text-emerald-300">finally</code>. Зараховано в портфоліо!»</>
                                    )}
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </div>
        </section>
    )
}
