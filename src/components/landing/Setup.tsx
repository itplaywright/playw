"use client"

import { motion } from "framer-motion"
import { Download, Laptop, Terminal, Chrome, ExternalLink } from "lucide-react"
import { useTranslations } from "next-intl"

export default function Setup() {
    const t = useTranslations("Setup")

    const setupSteps = [
        {
            title: t("step1_title"), desc: t("step1_desc"), icon: Download, color: "text-emerald-400", bg: "bg-emerald-500/10 border-emerald-500/25",
            link: "/setup", linkText: t("step1_link")
        },
        {
            title: t("step2_title"), desc: t("step2_desc"), icon: Laptop, color: "text-blue-400", bg: "bg-blue-500/10 border-blue-500/25",
            link: "https://code.visualstudio.com/", linkText: t("step2_link")
        },
        { title: t("step3_title"), desc: t("step3_desc"), icon: Chrome, color: "text-amber-400", bg: "bg-amber-500/10 border-amber-500/25" },
        {
            title: t("step4_title"), desc: t("step4_desc"), icon: Terminal, color: "text-purple-400", bg: "bg-purple-500/10 border-purple-500/25",
            code: "npm init playwright | pip install pytest-playwright | dotnet add package Microsoft.Playwright"
        },
    ]

    return (
        <section id="setup" className="py-20 bg-[#020617] border-b border-white/5">
            <div className="container mx-auto px-4 max-w-5xl">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="text-center mb-14"
                >
                    <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white mb-4 tracking-tight">{t("title")}</h2>
                    <p className="text-slate-400 text-base sm:text-lg max-w-2xl mx-auto">{t("subtitle")}</p>
                </motion.div>

                <div className="grid gap-6 md:grid-cols-2">
                    {setupSteps.map((step, idx) => (
                        <motion.div
                            key={idx}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: idx * 0.08 }}
                            className="rounded-3xl p-7 bg-[#0B1120]/90 border border-white/10 hover:border-blue-500/30 transition-all flex flex-col justify-between shadow-xl"
                        >
                            <div>
                                <div className="flex items-center gap-4 mb-4">
                                    <div className={`h-12 w-12 rounded-2xl ${step.bg} border flex items-center justify-center shrink-0`}>
                                        <step.icon className={`h-6 w-6 ${step.color}`} />
                                    </div>
                                    <div>
                                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">0{idx + 1}</span>
                                        <h3 className="text-lg font-black text-white">{step.title}</h3>
                                    </div>
                                </div>
                                <p className="text-slate-300 text-sm leading-relaxed mb-4">{step.desc}</p>
                            </div>

                            {step.link && (
                                <a
                                    href={step.link}
                                    target={step.link.startsWith("http") ? "_blank" : undefined}
                                    rel={step.link.startsWith("http") ? "noopener noreferrer" : undefined}
                                    className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-400 hover:text-blue-300 transition-colors"
                                >
                                    <span>{step.linkText}</span>
                                    <ExternalLink className="w-3.5 h-3.5" />
                                </a>
                            )}

                            {step.code && (
                                <div className="bg-[#030712] px-4 py-3 rounded-xl border border-white/10 flex items-center justify-between gap-3 overflow-x-auto">
                                    <code className="text-blue-400 font-mono text-xs whitespace-nowrap">{step.code}</code>
                                    <span className="text-[10px] text-slate-500 uppercase font-black shrink-0">Terminal</span>
                                </div>
                            )}
                        </motion.div>
                    ))}
                </div>

                <div className="mt-10 flex justify-center">
                    <div className="flex items-center gap-3 px-6 py-3 bg-emerald-500/10 border border-emerald-500/25 rounded-2xl">
                        <div className="h-2.5 w-2.5 rounded-full bg-emerald-400 animate-pulse" />
                        <span className="text-emerald-300 font-bold text-sm">{t("ready")}</span>
                    </div>
                </div>
            </div>
        </section>
    )
}
