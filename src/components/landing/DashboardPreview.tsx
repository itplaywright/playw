"use client"

import { motion } from "framer-motion"
import { BarChart3, CheckCircle, RotateCcw } from "lucide-react"
import { useTranslations } from "next-intl"

export default function DashboardPreview() {
    const t = useTranslations("DashboardPreview")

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
                            <BarChart3 className="mr-2 h-3.5 w-3.5" />
                            <span>{t("badge")}</span>
                        </div>
                        <h2 className="text-3xl sm:text-4xl font-black text-white mb-8 tracking-tight">{t("title")}</h2>
                        <ul className="space-y-6">
                            <li className="flex items-start gap-4">
                                <div className="h-11 w-11 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center shrink-0">
                                    <span className="text-emerald-400 font-black text-base">%</span>
                                </div>
                                <div>
                                    <h4 className="text-lg font-bold text-white mb-1">{t("feature1_title")}</h4>
                                    <p className="text-sm text-slate-400 leading-relaxed">{t("feature1_desc")}</p>
                                </div>
                            </li>
                            <li className="flex items-start gap-4">
                                <div className="h-11 w-11 rounded-xl bg-blue-500/10 border border-blue-500/25 flex items-center justify-center shrink-0">
                                    <CheckCircle className="h-5 w-5 text-blue-400" />
                                </div>
                                <div>
                                    <h4 className="text-lg font-bold text-white mb-1">{t("feature2_title")}</h4>
                                    <p className="text-sm text-slate-400 leading-relaxed">{t("feature2_desc")}</p>
                                </div>
                            </li>
                            <li className="flex items-start gap-4">
                                <div className="h-11 w-11 rounded-xl bg-purple-500/10 border border-purple-500/25 flex items-center justify-center shrink-0">
                                    <RotateCcw className="h-5 w-5 text-purple-400" />
                                </div>
                                <div>
                                    <h4 className="text-lg font-bold text-white mb-1">{t("feature3_title")}</h4>
                                    <p className="text-sm text-slate-400 leading-relaxed">{t("feature3_desc")}</p>
                                </div>
                            </li>
                        </ul>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="lg:w-1/2 w-full"
                    >
                        <div className="rounded-3xl border border-white/15 bg-[#0B1120]/90 p-8 shadow-2xl">
                            <div className="flex items-center justify-between mb-8">
                                <h3 className="text-white font-black text-xl">{t("dashboardTitle")}</h3>
                                <span className="text-emerald-400 bg-emerald-500/10 px-3.5 py-1 rounded-full text-xs font-black border border-emerald-500/25">
                                    {t("level")}
                                </span>
                            </div>

                            <div className="space-y-6">
                                <div>
                                    <div className="flex justify-between text-xs mb-2">
                                        <span className="text-slate-400 font-semibold">{t("overallProgress")}</span>
                                        <span className="text-white font-black">67%</span>
                                    </div>
                                    <div className="h-2.5 bg-white/5 rounded-full overflow-hidden">
                                        <div className="h-full w-[67%] bg-gradient-to-r from-blue-500 to-cyan-400 rounded-full" />
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="bg-white/[0.03] p-5 rounded-2xl border border-white/10">
                                        <span className="text-3xl sm:text-4xl font-black text-white">12</span>
                                        <p className="text-xs text-slate-400 font-medium mt-1">{t("tasksCompleted")}</p>
                                    </div>
                                    <div className="bg-white/[0.03] p-5 rounded-2xl border border-white/10">
                                        <span className="text-3xl sm:text-4xl font-black text-blue-400">35</span>
                                        <p className="text-xs text-slate-400 font-medium mt-1">{t("codeAttempts")}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </div>
        </section>
    )
}
