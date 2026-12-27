"use client"

import { motion } from "framer-motion"
import { Check, X } from "lucide-react"
import { useLocale } from "next-intl"

export default function Comparison() {
    const locale = useLocale()

    const title = locale === "en"
        ? "Why Engineers Choose Us Over Video Courses"
        : locale === "ru"
        ? "Почему выбирают нас, а не обычные видеокурсы"
        : "Чому обирають нас, а не звичайні відеокурси"

    const colFeature = locale === "en" ? "Feature" : locale === "ru" ? "Что получаете" : "Що отримуєте"
    const colUsual = locale === "en" ? "Typical Courses" : locale === "ru" ? "Обычные курсы" : "Звичайні курси"
    const colOurs = "Playwright Platform"

    const rows = locale === "en"
        ? [
            { feature: "In-browser live test runner (zero setup)", usual: false, ours: true },
            { feature: "Realistic sprint boards & tasks in Jira", usual: false, ours: true },
            { feature: "Code review by practicing Senior QA", usual: "Rarely / Generic", ours: "Per plan limits" },
            { feature: "Technical Mock Interview & Live Coding", usual: false, ours: true },
            { feature: "Free Demo before paying", usual: "Video preview only", ours: "23 lessons + 2 Jira tasks + demo interview" },
        ]
        : locale === "ru"
        ? [
            { feature: "Запуск тестов прямо в браузере (без настройки)", usual: false, ours: true },
            { feature: "Реалистичные проекты и задачи в Jira", usual: false, ours: true },
            { feature: "Ревью кода действующим Senior QA", usual: "По расписанию / шаблонно", ours: "В рамках тарифа" },
            { feature: "Симулятор собеседований и Live-кодинг", usual: false, ours: true },
            { feature: "Бесплатный тест-драйв до оплаты", usual: "Только 1 видеоурок", ours: "23 урока + 2 задачи Jira + демо-собеседование" },
        ]
        : [
            { feature: "Запуск тестів прямо в браузері (без налаштування)", usual: false, ours: true },
            { feature: "Реалістичні проєкти та задачі в Jira", usual: false, ours: true },
            { feature: "Рев'ю коду діючим Senior QA", usual: "За графіком / шаблонно", ours: "У межах тарифу" },
            { feature: "Симулятор співбесід та Live-кодинг", usual: false, ours: true },
            { feature: "Безкоштовний тест-драйв до оплати", usual: "Лише 1 відеоурок", ours: "23 уроки + 2 задачі Jira + демо-співбесіда" },
        ]

    return (
        <section className="py-24 bg-[#020617] border-t border-white/5">
            <div className="container mx-auto px-4 max-w-5xl">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                >
                    <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-center text-white mb-12 tracking-tight">
                        {title}
                    </h2>

                    <div className="overflow-x-auto rounded-3xl border border-white/10 bg-[#0B1120]/90 shadow-2xl">
                        <table className="w-full min-w-[520px] text-left border-collapse">
                            <thead>
                                <tr className="bg-white/[0.03] border-b border-white/10">
                                    <th className="p-4 sm:p-6 text-xs sm:text-sm font-black uppercase tracking-wider text-slate-300">{colFeature}</th>
                                    <th className="p-4 sm:p-6 text-xs sm:text-sm font-bold text-slate-400 text-center whitespace-nowrap">{colUsual}</th>
                                    <th className="p-4 sm:p-6 text-xs sm:text-base font-black text-blue-400 text-center whitespace-nowrap">{colOurs}</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/10">
                                {rows.map((item, idx) => (
                                    <tr key={idx} className="hover:bg-white/[0.02] transition-colors">
                                        <td className="p-4 sm:p-6 font-bold text-xs sm:text-base text-white">{item.feature}</td>
                                        <td className="p-4 sm:p-6 text-center text-xs sm:text-sm text-slate-400">
                                            {typeof item.usual === "boolean" ? (
                                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-500/15 border border-red-500/30 text-red-300 font-bold text-xs">
                                                    <X className="h-3.5 w-3.5" strokeWidth={2.5} />
                                                    <span>{locale === "en" ? "No" : locale === "ru" ? "Нет" : "Ні"}</span>
                                                </span>
                                            ) : (
                                                item.usual
                                            )}
                                        </td>
                                        <td className="p-4 sm:p-6 text-center font-bold text-xs sm:text-sm text-emerald-300">
                                            {typeof item.ours === "boolean" ? (
                                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-bold text-xs">
                                                    <Check className="h-3.5 w-3.5" strokeWidth={2.75} />
                                                    <span>{locale === "en" ? "Yes" : locale === "ru" ? "Есть" : "Є"}</span>
                                                </span>
                                            ) : (
                                                <span className="px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 inline-block whitespace-nowrap">
                                                    {item.ours}
                                                </span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </motion.div>
            </div>
        </section>
    )
}
