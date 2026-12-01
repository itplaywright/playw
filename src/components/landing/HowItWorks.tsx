"use client"

import { motion } from "framer-motion"
import { Code2, Play, Search, GraduationCap } from "lucide-react"
import { useTranslations } from "next-intl"

export default function HowItWorks() {
    const t = useTranslations("HowItWorks")

    const steps = [
        { title: t("step1_title"), desc: t("step1_desc"), icon: Search, color: "from-blue-500 to-cyan-500" },
        { title: t("step2_title"), desc: t("step2_desc"), icon: Code2, color: "from-purple-500 to-indigo-500" },
        { title: t("step3_title"), desc: t("step3_desc"), icon: Play, color: "from-emerald-500 to-teal-500" },
        { title: t("step4_title"), desc: t("step4_desc"), icon: GraduationCap, color: "from-amber-500 to-orange-500" },
    ]

    return (
        <section id="how-it-works" className="py-20 bg-[#020617] border-b border-white/5">
            <div className="container mx-auto px-4 max-w-7xl">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="text-center mb-14"
                >
                    <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white mb-4 tracking-tight">{t("title")}</h2>
                    <p className="text-slate-400 text-base sm:text-lg max-w-2xl mx-auto">
                        {t("subtitle")}
                    </p>
                </motion.div>

                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                    {steps.map((step, idx) => (
                        <motion.div
                            key={idx}
                            initial={{ opacity: 0, y: 24 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: idx * 0.08 }}
                            className="relative group h-full"
                        >
                            <div className="relative h-full flex flex-col p-7 rounded-3xl bg-[#0B1120]/90 border border-white/10 hover:border-blue-500/40 shadow-xl transition-all duration-300 hover:-translate-y-1.5">
                                <div className="flex items-center justify-between mb-6">
                                    <div className={`h-13 w-13 p-3.5 rounded-2xl bg-gradient-to-br ${step.color} flex items-center justify-center text-white shadow-lg`}>
                                        <step.icon className="h-6 w-6" />
                                    </div>
                                    <span className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-xs font-black text-slate-400 group-hover:text-white group-hover:border-blue-500/40 transition-colors">
                                        0{idx + 1}
                                    </span>
                                </div>
                                <h3 className="text-lg font-black text-white mb-2">{step.title}</h3>
                                <p className="text-sm text-slate-400 leading-relaxed">{step.desc}</p>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    )
}
