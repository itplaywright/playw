"use client"

import { motion } from "framer-motion"
import Link from "next/link"
import { ChevronRight, Target, Layout, Database, Terminal, ArrowRight } from "lucide-react"
import { useTranslations, useLocale } from "next-intl"

export default function Curriculum() {
    const t = useTranslations("Curriculum")
    const locale = useLocale()

    const modules = [
        {
            title: t("module1_title"),
            icon: Terminal,
            badge: locale === "en" ? "FREE IN DEMO" : locale === "ru" ? "БЕСПЛАТНО В DEMO" : "БЕЗКОШТОВНО В DEMO",
            topics: [t("module1_topic1"), t("module1_topic2"), t("module1_topic3"), t("module1_topic4")],
            color: "text-blue-400",
            border: "border-blue-500/30",
        },
        {
            title: t("module2_title"),
            icon: Layout,
            topics: [t("module2_topic1"), t("module2_topic2"), t("module2_topic3"), t("module2_topic4")],
            color: "text-purple-400",
            border: "border-white/10",
        },
        {
            title: t("module3_title"),
            icon: Target,
            topics: [t("module3_topic1"), t("module3_topic2"), t("module3_topic3"), t("module3_topic4")],
            color: "text-pink-400",
            border: "border-white/10",
        },
        {
            title: t("module4_title"),
            icon: Database,
            topics: [t("module4_topic1"), t("module4_topic2"), t("module4_topic3"), t("module4_topic4")],
            color: "text-emerald-400",
            border: "border-white/10",
        },
    ]

    return (
        <section id="curriculum" className="py-20 bg-[#020617] border-b border-white/5">
            <div className="container mx-auto px-4 max-w-6xl">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="text-center mb-14"
                >
                    <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white mb-4 tracking-tight">{t("title")}</h2>
                    <p className="text-slate-400 text-base sm:text-lg max-w-2xl mx-auto">{t("subtitle")}</p>
                </motion.div>

                <div className="grid gap-6 md:grid-cols-2 mb-12">
                    {modules.map((module, idx) => (
                        <motion.div
                            key={idx}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: idx * 0.08 }}
                            className={`bg-[#0B1120]/90 border ${module.border} rounded-3xl p-6 sm:p-8 hover:border-blue-500/40 transition-all duration-300 shadow-xl min-w-0`}
                        >
                            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                                <div className="flex items-center gap-4">
                                    <div className={`h-12 w-12 rounded-2xl bg-white/5 border border-white/10 ${module.color} flex items-center justify-center`}>
                                        <module.icon className="h-6 w-6" />
                                    </div>
                                    <h3 className="text-xl font-black text-white">{module.title}</h3>
                                </div>
                                {module.badge && (
                                    <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-[10px] font-black uppercase tracking-wider whitespace-nowrap">
                                        {module.badge}
                                    </span>
                                )}
                            </div>

                            <ul className="space-y-3">
                                {module.topics.map((topic, tIdx) => (
                                    <li key={tIdx} className="flex items-center gap-2.5 text-slate-300 text-sm sm:text-base">
                                        <ChevronRight className={`h-4 w-4 ${module.color} shrink-0`} />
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
                        className="group inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-black text-sm shadow-lg shadow-blue-600/25 transition-all hover:scale-[1.02] active:scale-95"
                    >
                        <span>
                            {locale === "en" ? "Try Levels 0–1 Free Now" : locale === "ru" ? "Пройти уровни 0–1 бесплатно" : "Пройти рівні 0–1 безкоштовно"}
                        </span>
                        <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                    </Link>
                </div>
            </div>
        </section>
    )
}
