"use client"

import { motion } from "framer-motion"
import Link from "next/link"
import { ArrowRight, Code2, FolderKanban, ShieldAlert, Zap } from "lucide-react"
import { useLocale } from "next-intl"

export default function BrutalValueSection() {
    const locale = useLocale()

    const stats = locale === "en"
        ? [
            { value: "150+", label: "Practical automation tasks" },
            { value: "53", label: "Free lessons in Demo (Levels 0–1)" },
            { value: "3", label: "Stacks: TypeScript, Python, C#" },
            { value: "30 PR", label: "Mentor review in Base (∞ in Pro)" },
        ]
        : locale === "ru"
        ? [
            { value: "150+", label: "Практических задач автоматизации" },
            { value: "53", label: "Бесплатных урока в Demo (Уровни 0–1)" },
            { value: "3", label: "Стека: TypeScript, Python, C#" },
            { value: "30 PR", label: "Ревью ментором в Base (∞ в Pro)" },
        ]
        : [
            { value: "150+", label: "Практичних завдань автоматизації" },
            { value: "53", label: "Безкоштовні уроки в Demo (Рівні 0–1)" },
            { value: "3", label: "Стеки: TypeScript, Python, C#" },
            { value: "30 PR", label: "Рев'ю ментором у Base (∞ у Pro)" },
        ]

    const pains = locale === "en"
        ? [
            {
                icon: Code2,
                pain: "“I know theory, but freeze on live coding.”",
                fix: "You write Playwright code in the browser from lesson #1 and train timed live-coding interview tasks.",
                accent: "from-blue-500/20 to-cyan-500/5 border-blue-500/30 text-blue-400",
            },
            {
                icon: FolderKanban,
                pain: "“No practical project experience for my CV.”",
                fix: "Work inside realistic Jira sprint boards on training web apps, submit Pull Requests, and build a verified portfolio.",
                accent: "from-purple-500/20 to-indigo-500/5 border-purple-500/30 text-purple-400",
            },
            {
                icon: ShieldAlert,
                pain: "“Video courses never check my code.”",
                fix: "A practicing Senior Automation QA reviews your architecture, selectors, and async patterns before passing your task.",
                accent: "from-amber-500/20 to-orange-500/5 border-amber-500/30 text-amber-400",
            },
        ]
        : locale === "ru"
        ? [
            {
                icon: Code2,
                pain: "«Знаю теорию, но теряюсь на лайв-кодинге»",
                fix: "Пишешь код в браузере с 1-го урока и тренируешь реальные задачи лайв-кодинга на время.",
                accent: "from-blue-500/20 to-cyan-500/5 border-blue-500/30 text-blue-400",
            },
            {
                icon: FolderKanban,
                pain: "«Нет проектного опыта для резюме»",
                fix: "Работаешь в реалистичной Jira-доске над учебными проектами, сдаешь Pull Request и собираешь портфолио.",
                accent: "from-purple-500/20 to-indigo-500/5 border-purple-500/30 text-purple-400",
            },
            {
                icon: ShieldAlert,
                pain: "«На видеокурсах никто не проверяет код»",
                fix: "Действующий Senior Automation QA разбирает твои локаторы, Page Object и фикстуры до уровня production.",
                accent: "from-amber-500/20 to-orange-500/5 border-amber-500/30 text-amber-400",
            },
        ]
        : [
            {
                icon: Code2,
                pain: "«Знаю теорію, але гублюся на лайв-кодингу»",
                fix: "Пишеш бойовий код у браузері з 1-го уроку і тренуєш реальні задачі лайв-кодингу зі співбесід на час.",
                accent: "from-blue-500/20 to-cyan-500/5 border-blue-500/30 text-blue-400",
            },
            {
                icon: FolderKanban,
                pain: "«Немає проєктного досвіду для резюме»",
                fix: "Працюєш у реалістичній Jira-дошці над навчальними проєктами, здаєш Pull Request і формуєш підтверджене портфоліо.",
                accent: "from-purple-500/20 to-indigo-500/5 border-purple-500/30 text-purple-400",
            },
            {
                icon: ShieldAlert,
                pain: "«На відеокурсах ніхто не дивиться твій код»",
                fix: "Діючий Senior Automation QA розбирає твою архітектуру, локатори та фікстури — без заліку «для галочки».",
                accent: "from-amber-500/20 to-orange-500/5 border-amber-500/30 text-amber-400",
            },
        ]

    const heading = locale === "en"
        ? "Why Strong Manual QAs Struggle on Automation Interviews — And How We Fix It"
        : locale === "ru"
        ? "Почему даже сильные Manual QA сыплются на тех. собеседовании — и как это исправить"
        : "Чому навіть сильні Manual QA сипляться на тех. співбесіді — і як це виправити"

    const ctaText = locale === "en"
        ? "Explore Interactive Demo"
        : locale === "ru"
        ? "Открыть интерактивное Demo"
        : "Відкрити інтерактивне Demo"

    return (
        <section className="py-16 lg:py-24 bg-[#020617] border-y border-white/10 relative overflow-hidden">
            <div className="container mx-auto px-4 max-w-7xl">
                {/* Bold Stats Strip */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-16">
                    {stats.map((s, idx) => (
                        <motion.div
                            key={idx}
                            initial={{ opacity: 0, y: 16 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: idx * 0.05 }}
                            className="p-6 rounded-3xl bg-white/[0.03] border border-white/10 text-center hover:border-blue-500/30 transition-colors"
                        >
                            <div className="text-3xl sm:text-4xl font-black text-white tracking-tight mb-1">
                                {s.value}
                            </div>
                            <div className="text-xs sm:text-sm text-slate-400 font-semibold">
                                {s.label}
                            </div>
                        </motion.div>
                    ))}
                </div>

                {/* Brutal Truths Header */}
                <div className="text-center max-w-3xl mx-auto mb-12">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-500/10 border border-red-500/25 text-red-400 text-[11px] font-black uppercase tracking-wider mb-4">
                        <Zap className="w-3.5 h-3.5" />
                        {locale === "en" ? "No Fluff. Just Results." : locale === "ru" ? "Без воды. Только результат." : "Жодної води. Тільки результат."}
                    </span>
                    <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight leading-tight">
                        {heading}
                    </h2>
                </div>

                {/* 3 Pain -> Fix Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
                    {pains.map((item, idx) => {
                        const Icon = item.icon
                        return (
                            <motion.div
                                key={idx}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: idx * 0.08 }}
                                className={`p-7 rounded-3xl bg-gradient-to-br ${item.accent} border backdrop-blur-md flex flex-col justify-between`}
                            >
                                <div>
                                    <div className="w-11 h-11 rounded-2xl bg-black/30 border border-white/10 flex items-center justify-center mb-5">
                                        <Icon className="w-5 h-5" />
                                    </div>
                                    <h3 className="text-lg font-black text-white mb-3 leading-snug">
                                        {item.pain}
                                    </h3>
                                    <p className="text-sm text-slate-300 leading-relaxed font-medium">
                                        {item.fix}
                                    </p>
                                </div>
                            </motion.div>
                        )
                    })}
                </div>

                {/* Mid-page Conversion Trigger */}
                <div className="flex justify-center">
                    <Link
                        href="/register"
                        className="group inline-flex items-center gap-2.5 px-8 py-4 rounded-2xl bg-white text-slate-950 hover:bg-blue-50 font-black text-base shadow-xl shadow-white/10 transition-all hover:scale-[1.02] active:scale-95"
                    >
                        <span>{ctaText}</span>
                        <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
                    </Link>
                </div>
            </div>
        </section>
    )
}
