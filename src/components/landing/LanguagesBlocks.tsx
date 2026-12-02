"use client"

import { motion } from "framer-motion"
import Link from "next/link"
import { useTranslations, useLocale } from "next-intl"
import { Terminal, Code2, Cpu, ArrowRight } from "lucide-react"

export default function LanguagesBlocks() {
    const t = useTranslations("LanguagesBlocks")
    const locale = useLocale()

    const languages = [
        {
            id: "typescript",
            name: "TypeScript",
            tag: locale === "en" ? "Primary Stack" : locale === "ru" ? "Основной стек" : "Основний стек",
            icon: <Terminal className="w-7 h-7" />,
            gradient: "from-blue-500 to-cyan-500",
            border: "border-blue-500/25 hover:border-blue-400/60",
            bg: "bg-[#0B1120]/90",
        },
        {
            id: "python",
            name: "Python",
            tag: "pytest + async",
            icon: <Cpu className="w-7 h-7" />,
            gradient: "from-amber-400 to-orange-500",
            border: "border-amber-500/25 hover:border-amber-400/60",
            bg: "bg-[#0B1120]/90",
        },
        {
            id: "csharp",
            name: "C# (.NET)",
            tag: "Enterprise QA",
            icon: <Code2 className="w-7 h-7" />,
            gradient: "from-purple-500 to-pink-500",
            border: "border-purple-500/25 hover:border-purple-400/60",
            bg: "bg-[#0B1120]/90",
        },
    ]

    return (
        <section className="py-20 bg-[#020617] border-b border-white/5">
            <div className="container mx-auto px-4 max-w-6xl">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="text-center mb-12"
                >
                    <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
                        {t("title")}
                    </h2>
                    <p className="mt-3 text-base sm:text-lg text-slate-400 max-w-2xl mx-auto">
                        {t("subtitle")}
                    </p>
                </motion.div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {languages.map((lang, idx) => (
                        <motion.div
                            key={lang.id}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: idx * 0.08 }}
                            className={`group flex flex-col justify-between p-7 rounded-3xl border ${lang.border} ${lang.bg} transition-all duration-300 hover:-translate-y-1.5 shadow-xl`}
                        >
                            <div>
                                <div className="flex items-center justify-between mb-6">
                                    <div className={`h-14 w-14 rounded-2xl bg-gradient-to-br ${lang.gradient} flex items-center justify-center text-white shadow-lg`}>
                                        {lang.icon}
                                    </div>
                                    <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[11px] font-bold text-slate-300">
                                        {lang.tag}
                                    </span>
                                </div>
                                <h3 className="text-2xl font-black text-white mb-2">{lang.name}</h3>
                                <p className="text-sm text-slate-400 leading-relaxed mb-6">
                                    {t(`desc_${lang.id}`)}
                                </p>
                            </div>

                            <Link
                                href="/register"
                                className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-blue-400 group-hover:text-blue-300 transition-colors"
                            >
                                <span>{locale === "en" ? "Start Free" : locale === "ru" ? "Начать бесплатно" : "Почати безкоштовно"}</span>
                                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                            </Link>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    )
}
