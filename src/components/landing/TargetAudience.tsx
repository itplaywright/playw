"use client"

import { motion } from "framer-motion"
import { CheckCircle2, XCircle } from "lucide-react"
import { useTranslations } from "next-intl"

export default function TargetAudience() {
    const t = useTranslations("TargetAudience")

    const audienceList = [
        { text: t("suitable1") },
        { text: t("suitable2") },
        { text: t("suitable3") },
        { text: t("suitable4") },
    ]

    return (
        <section className="py-20 bg-[#020617] relative overflow-hidden border-b border-white/5">
            <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-emerald-500/5 rounded-full blur-[120px] -z-10" />
            <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-red-500/5 rounded-full blur-[120px] -z-10" />

            <div className="container mx-auto px-4 max-w-6xl">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                >
                    <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-center text-white mb-12 tracking-tight">
                        {t("title")}
                    </h2>

                    <div className="grid gap-6 md:grid-cols-2">
                        <div className="rounded-3xl p-8 border border-emerald-500/25 bg-[#0B1120]/90 shadow-xl">
                            <h3 className="text-xl sm:text-2xl font-black text-white mb-6 flex items-center gap-3">
                                <span className="h-10 w-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center">
                                    <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                                </span>
                                {t("suitableTitle")}
                            </h3>
                            <ul className="space-y-4">
                                {audienceList.map((item, index) => (
                                    <li
                                        key={index}
                                        className="flex items-start gap-3 p-3.5 rounded-2xl bg-white/[0.02] border border-white/5"
                                    >
                                        <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400 mt-0.5" />
                                        <span className="text-slate-200 font-medium text-sm sm:text-base leading-snug">{item.text}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div className="rounded-3xl p-8 border border-red-500/20 bg-[#0B1120]/90 shadow-xl">
                            <h3 className="text-xl sm:text-2xl font-black text-white mb-6 flex items-center gap-3">
                                <span className="h-10 w-10 rounded-xl bg-red-500/15 border border-red-500/30 flex items-center justify-center">
                                    <XCircle className="w-5 h-5 text-red-400" />
                                </span>
                                {t("notSuitableTitle")}
                            </h3>
                            <ul className="space-y-4">
                                <li className="flex items-start gap-3 p-3.5 rounded-2xl bg-red-500/[0.04] border border-red-500/10">
                                    <XCircle className="h-5 w-5 shrink-0 text-red-400 mt-0.5" />
                                    <span className="text-slate-300 font-medium text-sm sm:text-base leading-snug">{t("notSuitable1")}</span>
                                </li>
                                <li className="flex items-start gap-3 p-3.5 rounded-2xl bg-red-500/[0.04] border border-red-500/10">
                                    <XCircle className="h-5 w-5 shrink-0 text-red-400 mt-0.5" />
                                    <span className="text-slate-300 font-medium text-sm sm:text-base leading-snug">{t("notSuitable2")}</span>
                                </li>
                            </ul>
                        </div>
                    </div>
                </motion.div>
            </div>
        </section>
    )
}
