"use client"

import { motion } from "framer-motion"
import Link from "next/link"
import { ArrowRight, Flame } from "lucide-react"
import { useLocale } from "next-intl"

export default function CallToAction() {
    const locale = useLocale()

    const copy = locale === "en"
        ? {
            badge: "Free Demo • No Credit Card",
            title1: "Write Your First Playwright Test",
            titleHighlight: "In The Next 60 Seconds",
            subtitle: "Register now to unlock 53 free lessons (Levels 0–1), preview a real Jira sprint board, and try the technical interview simulator.",
            cta: "Create Free Account",
            note: "Takes 15 seconds • Instant access",
        }
        : locale === "ru"
        ? {
            badge: "Бесплатное Demo • Без карты",
            title1: "Напиши свой первый автотест",
            titleHighlight: "уже через 60 секунд",
            subtitle: "Зарегистрируйся сейчас и получи бесплатный доступ к 53 урокам (Уровни 0–1), просмотру Jira-доски и демо-собеседованию.",
            cta: "Создать бесплатный аккаунт",
            note: "Регистрация за 15 секунд • Мгновенный доступ",
        }
        : {
            badge: "Безкоштовне Demo • Без картки",
            title1: "Напиши свій перший автотест",
            titleHighlight: "вже через 60 секунд",
            subtitle: "Зареєструйся зараз і отримай безкоштовний доступ до 53 уроків (Рівні 0–1), перегляду Jira-дошки та демо-співбесіди.",
            cta: "Створити безкоштовний акаунт",
            note: "Реєстрація за 15 секунд • Миттєвий доступ",
        }

    return (
        <section className="py-24 relative overflow-hidden bg-[#020617]">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-600/15 blur-[140px] rounded-full -z-10" />

            <div className="container mx-auto px-4 max-w-5xl relative z-10 text-center">
                <motion.div
                    initial={{ opacity: 0, y: 30, scale: 0.97 }}
                    whileInView={{ opacity: 1, y: 0, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                    className="rounded-[2rem] sm:rounded-[2.5rem] border border-blue-500/30 bg-gradient-to-br from-[#0B1120] via-[#0F172A] to-[#0B1120] p-6 sm:p-10 md:p-16 shadow-2xl shadow-blue-950/50 relative overflow-hidden"
                >
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-blue-500 to-transparent opacity-60" />

                    <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-black uppercase tracking-wider mb-6">
                        <Flame className="w-3.5 h-3.5 text-amber-400" />
                        <span>{copy.badge}</span>
                    </div>

                    <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-white mb-6 tracking-tight leading-tight">
                        {copy.title1} <br className="hidden sm:block" />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-300">
                            {copy.titleHighlight}
                        </span>
                    </h2>

                    <p className="text-slate-300 text-base sm:text-lg md:text-xl mb-10 max-w-2xl mx-auto leading-relaxed font-medium">
                        {copy.subtitle}
                    </p>

                    <div className="flex flex-col items-center gap-3">
                        <Link
                            href="/register"
                            className="group inline-flex h-14 sm:h-16 items-center justify-center rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 px-10 text-base sm:text-lg font-black text-white shadow-[0_0_40px_-5px_rgba(37,99,235,0.8)] transition-all hover:scale-[1.03] active:scale-95"
                        >
                            <span>{copy.cta}</span>
                            <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
                        </Link>
                        <span className="text-xs text-slate-400 font-semibold">{copy.note}</span>
                    </div>
                </motion.div>
            </div>
        </section>
    )
}
