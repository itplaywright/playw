"use client"

import { motion } from "framer-motion"
import { Zap, Globe, Cpu } from "lucide-react"
import { useTranslations } from "next-intl"

export default function WhyPlaywright() {
    const t = useTranslations("WhyPlaywright")

    const features = [
        { icon: Globe, title: t("feature1_title"), desc: t("feature1_desc"), color: "from-cyan-500 to-blue-600" },
        { icon: Zap, title: t("feature2_title"), desc: t("feature2_desc"), color: "from-amber-400 to-orange-500" },
        { icon: Cpu, title: t("feature3_title"), desc: t("feature3_desc"), color: "from-purple-500 to-pink-500" },
    ]

    return (
        <section className="py-20 bg-[#020617] border-b border-white/5">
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

                <div className="grid gap-6 md:grid-cols-3">
                    {features.map((feature, idx) => (
                        <motion.div
                            key={idx}
                            initial={{ opacity: 0, y: 24 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: idx * 0.08 }}
                            className="bg-[#0B1120]/90 border border-white/10 hover:border-blue-500/40 rounded-3xl p-8 flex flex-col items-center text-center group hover:-translate-y-1.5 transition-all duration-300 shadow-xl"
                        >
                            <div className={`mb-6 h-16 w-16 rounded-2xl bg-gradient-to-br ${feature.color} flex items-center justify-center text-white shadow-lg`}>
                                <feature.icon className="h-8 w-8" />
                            </div>
                            <h3 className="text-xl font-black text-white mb-3">{feature.title}</h3>
                            <p className="text-slate-400 leading-relaxed text-sm sm:text-base">{feature.desc}</p>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    )
}
