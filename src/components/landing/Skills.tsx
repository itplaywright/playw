"use client"

import { motion } from "framer-motion"
import { useTranslations } from "next-intl"

const skillsList = [
    "Locators & Selectors",
    "Actions & Assertions",
    "Page Object Model",
    "API Testing",
    "Parallel Execution",
    "Visual Testing",
    "Network Interception",
    "Authentication Flows",
    "CI/CD (GitHub Actions)",
    "Custom Fixtures",
]

export default function Skills() {
    const t = useTranslations("Skills")

    return (
        <section className="py-16 bg-[#020617] border-b border-white/5">
            <div className="container mx-auto px-4 max-w-5xl">
                <motion.h2
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="text-2xl sm:text-3xl font-black text-center text-white mb-10 tracking-tight"
                >
                    {t("title")}
                </motion.h2>
                <div className="flex flex-wrap justify-center gap-3">
                    {skillsList.map((skill, idx) => (
                        <motion.div
                            key={idx}
                            initial={{ opacity: 0, scale: 0.92 }}
                            whileInView={{ opacity: 1, scale: 1 }}
                            viewport={{ once: true }}
                            transition={{ delay: idx * 0.04 }}
                            className="px-5 py-2.5 rounded-2xl bg-[#0B1120] border border-white/10 text-slate-200 font-bold text-sm hover:border-blue-500/40 hover:text-white transition-all cursor-default"
                        >
                            {skill}
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    )
}
