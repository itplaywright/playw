"use client"

import { motion } from "framer-motion"
import Link from "next/link"
import { ChevronRight, Terminal, Layout, ShieldCheck, Cpu, ArrowRight, GitBranch } from "lucide-react"
import { useLocale } from "next-intl"

export default function Curriculum() {
    const locale = useLocale()

    const stages = [
        {
            stage: locale === "en" ? "Stage 1 • Levels 0–1" : locale === "ru" ? "Этап 1 • Уровни 0–1" : "Етап 1 • Рівні 0–1",
            title: locale === "en" ? "TypeScript & Core Playwright" : locale === "ru" ? "TypeScript и база Playwright" : "TypeScript та основи Playwright",
            badge: locale === "en" ? "FREE IN DEMO (53 LESSONS)" : locale === "ru" ? "БЕСПЛАТНО В DEMO (53 УРОКА)" : "БЕЗКОШТОВНО В DEMO (53 УРОКИ)",
            badgeClass: "bg-emerald-500/15 border-emerald-500/30 text-emerald-400",
            border: "border-emerald-500/30",
            icon: Terminal,
            color: "text-emerald-400",
            topics: locale === "en"
                ? [
                    "Strict TypeScript, async/await, Generics & Interfaces",
                    "Resilient user-facing locators (getByRole, getByTestId, filter)",
                    "Web-first auto-retrying assertions & soft assertions",
                    "Zero waitForTimeout() discipline & trace debugging",
                ]
                : locale === "ru"
                ? [
                    "Строгий TypeScript, async/await, Generics и интерфейсы",
                    "Надёжные user-facing локаторы (getByRole, getByTestId, filter)",
                    "Web-first auto-retrying assertions и soft assertions",
                    "Работа без waitForTimeout() и отладка через Trace Viewer",
                ]
                : [
                    "Строгий TypeScript, async/await, Generics та інтерфейси",
                    "Надійні user-facing локатори (getByRole, getByTestId, filter)",
                    "Web-first auto-retrying assertions та soft assertions",
                    "Робота без waitForTimeout() та відладка через Trace Viewer",
                ],
        },
        {
            stage: locale === "en" ? "Stage 2 • Levels 2–4" : locale === "ru" ? "Этап 2 • Уровни 2–4" : "Етап 2 • Рівні 2–4",
            title: locale === "en" ? "POM, Fixtures & Architecture" : locale === "ru" ? "POM, Фикстуры и Архитектура" : "POM, Фікстури та Архітектура",
            badge: "Middle Level",
            badgeClass: "bg-blue-500/15 border-blue-500/30 text-blue-400",
            border: "border-white/10",
            icon: Layout,
            color: "text-blue-400",
            topics: locale === "en"
                ? [
                    "Page Object Model & Component Object composition",
                    "Custom test.extend() fixtures with automatic teardown",
                    "API + UI hybrid seeding via APIRequestContext",
                    "Visual regression snapshots & cross-browser viewports",
                ]
                : locale === "ru"
                ? [
                    "Page Object Model и композиция Component Object",
                    "Кастомные test.extend() фикстуры с автоматическим teardown",
                    "API + UI гибридный seeding через APIRequestContext",
                    "Visual regression снапшоты и кросс-браузерные тесты",
                ]
                : [
                    "Page Object Model та композиція Component Object",
                    "Кастомні test.extend() фікстури з автоматичним teardown",
                    "API + UI гібридний seeding через APIRequestContext",
                    "Visual regression снепшоти та кросбраузерні тести",
                ],
        },
        {
            stage: locale === "en" ? "Stage 3 • Levels 5–7" : locale === "ru" ? "Этап 3 • Уровни 5–7" : "Етап 3 • Рівні 5–7",
            title: locale === "en" ? "Auth, Network & Real Challenges" : locale === "ru" ? "Auth, Перехват сети и Real World" : "Auth, Мережа та Real World",
            badge: "Middle+ / Senior",
            badgeClass: "bg-purple-500/15 border-purple-500/30 text-purple-400",
            border: "border-white/10",
            icon: ShieldCheck,
            color: "text-purple-400",
            topics: locale === "en"
                ? [
                    "StorageState auth reuse across parallel workers (0ms login)",
                    "page.route() mocking, 429/500 error recovery & HAR replay",
                    "Handling Shadow DOM, iframes, file uploads & WebSockets",
                    "Real Jira commercial sprints with Pull Request mentor review",
                ]
                : locale === "ru"
                ? [
                    "StorageState авторизация для параллельных воркеров (0ms логин)",
                    "Мокирование page.route(), эмуляция 429/500 и HAR replay",
                    "Работа с Shadow DOM, iframes, загрузкой файлов и WebSockets",
                    "Реальные спринты в Jira и ревью Pull Request ментором",
                ]
                : [
                    "StorageState авторизація для паралельних воркерів (0ms логін)",
                    "Мокування page.route(), емуляція 429/500 та HAR replay",
                    "Робота з Shadow DOM, iframes, завантаженням файлів і WebSockets",
                    "Реальні спринти в Jira та рев'ю Pull Request ментором",
                ],
        },
        {
            stage: locale === "en" ? "Stage 4 • Levels 8–10" : locale === "ru" ? "Этап 4 • Уровни 8–10" : "Етап 4 • Рівні 8–10",
            title: locale === "en" ? "CI/CD, Sharding & Tech Interview" : locale === "ru" ? "CI/CD, Шардинг и Тех. интервью" : "CI/CD, Шардинг та Співбесіда",
            badge: "Senior / Lead",
            badgeClass: "bg-amber-500/15 border-amber-500/30 text-amber-400",
            border: "border-white/10",
            icon: Cpu,
            color: "text-amber-400",
            topics: locale === "en"
                ? [
                    "GitHub Actions matrix sharding (--shard=1/4) & blob reports",
                    "Parallel worker isolation, test.info() & custom reporters",
                    "Timed Live Coding challenges & Knowledge Matrix mastery",
                    "Full mock technical interview & verified Graduate Certificate",
                ]
                : locale === "ru"
                ? [
                    "GitHub Actions matrix sharding (--shard=1/4) и blob-отчёты",
                    "Изоляция воркеров, test.info() и кастомные репортеры",
                    "Лайв-кодинг задачи на время и матрица компетенций",
                    "Полноценное тех. собеседование и верифицированный сертификат",
                ]
                : [
                    "GitHub Actions matrix sharding (--shard=1/4) та blob-звіти",
                    "Ізоляція воркерів, test.info() та кастомні репортери",
                    "Лайв-кодинг задачі на час та матриця компетенцій",
                    "Повноцінне тех. інтерв'ю та верифікований сертифікат",
                ],
        },
    ]

    const heading = locale === "en"
        ? "10-Level Engineering Roadmap: From Zero to Senior AQA"
        : locale === "ru"
        ? "Программа 0–10: От первых локаторов до Senior-фреймворков"
        : "Програма 0–10: Від перших локаторів до Senior-фреймворків"

    const subheading = locale === "en"
        ? "150+ hands-on tasks, real Jira commercial projects, and mandatory Senior Mentor PR reviews."
        : locale === "ru"
        ? "150+ практических задач, реальные Jira-проекты и обязательное ревью кода от Senior QA ментора."
        : "150+ практичних задач, реальні Jira-проєкти та обов'язкове рев'ю коду від Senior QA ментора."

    return (
        <section id="curriculum" className="py-20 bg-[#020617] border-b border-white/5">
            <div className="container mx-auto px-4 max-w-6xl">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="text-center mb-14"
                >
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-[11px] font-black uppercase tracking-wider mb-4">
                        <GitBranch className="w-3.5 h-3.5" />
                        Levels 0 → 10
                    </span>
                    <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white mb-4 tracking-tight">{heading}</h2>
                    <p className="text-slate-400 text-sm sm:text-base lg:text-lg max-w-2xl mx-auto">{subheading}</p>
                </motion.div>

                <div className="grid gap-6 md:grid-cols-2 mb-12">
                    {stages.map((stage, idx) => (
                        <motion.div
                            key={idx}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: idx * 0.08 }}
                            className={`bg-[#0B1120]/90 border ${stage.border} rounded-3xl p-6 sm:p-8 hover:border-blue-500/40 transition-all duration-300 shadow-xl min-w-0`}
                        >
                            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                                <div className="flex items-center gap-3.5">
                                    <div className={`h-11 w-11 rounded-2xl bg-white/5 border border-white/10 ${stage.color} flex items-center justify-center shrink-0`}>
                                        <stage.icon className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <span className="text-[11px] font-black uppercase tracking-wider text-slate-400 block">{stage.stage}</span>
                                        <h3 className="text-lg sm:text-xl font-black text-white">{stage.title}</h3>
                                    </div>
                                </div>
                                <span className={`px-2.5 py-1 rounded-full border text-[10px] font-black uppercase tracking-wider whitespace-nowrap ${stage.badgeClass}`}>
                                    {stage.badge}
                                </span>
                            </div>

                            <ul className="space-y-3">
                                {stage.topics.map((topic, tIdx) => (
                                    <li key={tIdx} className="flex items-start gap-2.5 text-slate-300 text-xs sm:text-sm leading-relaxed">
                                        <ChevronRight className={`h-4 w-4 ${stage.color} shrink-0 mt-0.5`} />
                                        <span className="font-medium">{topic}</span>
                                    </li>
                                ))}
                            </ul>
                        </motion.div>
                    ))}
                </div>

                <div className="flex justify-center">
                    <Link
                        href="/register"
                        className="group inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-black text-sm sm:text-base shadow-lg shadow-blue-600/25 transition-all hover:scale-[1.02] active:scale-95"
                    >
                        <span>
                            {locale === "en" ? "Start Levels 0–1 Free Now" : locale === "ru" ? "Начать уровни 0–1 бесплатно" : "Почати рівні 0–1 безкоштовно"}
                        </span>
                        <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                    </Link>
                </div>
            </div>
        </section>
    )
}
