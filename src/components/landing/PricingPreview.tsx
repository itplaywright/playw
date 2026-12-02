"use client"

import Link from "next/link"
import { useLocale } from "next-intl"
import { Check, ArrowRight, Crown, Shield, Terminal, Users } from "lucide-react"

export default function PricingPreview() {
    const locale = useLocale()

    const plans = [
        {
            id: "demo",
            name: "Demo",
            price: locale === "en" ? "Free" : locale === "ru" ? "Бесплатно" : "Безкоштовно",
            period: locale === "en" ? "forever" : locale === "ru" ? "навсегда" : "назавжди",
            icon: Terminal,
            border: "border-white/10",
            features: locale === "en"
                ? ["Levels 0–1 (53 lessons)", "Jira board preview", "Demo interview (2 questions)"]
                : locale === "ru"
                ? ["Уровни 0–1 (53 урока)", "Просмотр Jira-доски", "Демо-интервью (2 вопроса)"]
                : ["Рівні 0–1 (53 уроки)", "Перегляд Jira-дошки", "Демо-співбесіда (2 питання)"],
            cta: locale === "en" ? "Start Free" : locale === "ru" ? "Начать бесплатно" : "Почати безкоштовно",
            href: "/register",
            highlight: false,
        },
        {
            id: "base",
            name: locale === "en" ? "Base Course" : "Курс Base",
            price: "6 000 ₴",
            period: locale === "en" ? "one-time (1 user)" : locale === "ru" ? "разово (1 чел.)" : "разово (1 особа)",
            icon: Shield,
            border: "border-blue-500/30",
            features: locale === "en"
                ? ["All 10 levels (150+ tasks)", "Jira sprints + Mentor review", "Interview simulator + Certificate"]
                : locale === "ru"
                ? ["Все 10 уровней (150+ задач)", "Jira + ревью ментором", "Симулятор интервью + сертификат"]
                : ["Усі 10 рівнів (150+ задач)", "Jira + рев'ю ментором", "Співбесіда + сертифікат"],
            cta: locale === "en" ? "Choose Base" : locale === "ru" ? "Выбрать Base" : "Обрати Base",
            href: "/pricing",
            highlight: false,
        },
        {
            id: "pro",
            name: locale === "en" ? "Pro Subscription" : locale === "ru" ? "Подписка Pro" : "Підписка Pro",
            price: "2 000 ₴",
            period: locale === "en" ? "/ month" : locale === "ru" ? "/ месяц" : "/ місяць",
            icon: Crown,
            border: "border-amber-500/50",
            features: locale === "en"
                ? ["All 10 levels & Jira sprints", "Senior Mentor PR reviews", "Live Coding + Certificate"]
                : locale === "ru"
                ? ["Все 10 уровней и Jira", "Ревью PR от Senior ментора", "Live Coding + сертификат"]
                : ["Усі 10 рівнів та Jira", "Рев'ю PR від Senior ментора", "Live Coding + сертифікат"],
            cta: locale === "en" ? "Choose Pro" : locale === "ru" ? "Выбрать Pro" : "Обрати Pro",
            href: "/pricing",
            highlight: true,
        },
        {
            id: "b2b",
            name: locale === "en" ? "B2B Team" : locale === "ru" ? "B2B Лицензия" : "B2B Ліцензія",
            price: "20 000 ₴",
            period: locale === "en" ? "/ month (up to 10)" : locale === "ru" ? "/ мес. (до 10 чел.)" : "/ міс. (до 10 осіб)",
            icon: Users,
            border: "border-purple-500/30",
            features: locale === "en"
                ? ["Up to 10 QA engineers", "Team Lead analytics", "Priority <12h mentor review"]
                : locale === "ru"
                ? ["До 10 QA-инженеров", "Аналитика для тимлида", "Приоритетное ревью <12ч"]
                : ["До 10 QA-інженерів", "Аналітика для тімліда", "Пріоритетне рев'ю <12 год"],
            cta: locale === "en" ? "Team Details" : locale === "ru" ? "Для команд" : "Для команд",
            href: "/pricing",
            highlight: false,
        },
    ]

    const heading = locale === "en" ? "Transparent Plans" : locale === "ru" ? "Прозрачные тарифы" : "Прозорі тарифи"
    const subheading = locale === "en"
        ? "Start with 53 free lessons in Demo, or unlock full mentorship and Jira projects."
        : locale === "ru"
        ? "Начните с 53 бесплатных уроков в Demo или откройте полное менторство и Jira-проекты."
        : "Почніть із 53 безкоштовних уроків у Demo або відкрийте повне менторство та Jira-проєкти."

    return (
        <section id="pricing-preview" className="py-20 bg-[#020617] border-b border-white/5">
            <div className="container mx-auto px-4 max-w-7xl">
                <div className="text-center max-w-2xl mx-auto mb-12">
                    <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight mb-3">{heading}</h2>
                    <p className="text-sm sm:text-base text-slate-400">{subheading}</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                    {plans.map((p) => {
                        const Icon = p.icon
                        return (
                            <div
                                key={p.id}
                                className={`rounded-3xl border ${p.border} bg-[#0B1120]/90 p-6 flex flex-col justify-between shadow-xl ${
                                    p.highlight ? "ring-1 ring-amber-500/30" : ""
                                }`}
                            >
                                <div>
                                    <div className="flex items-center justify-between mb-4">
                                        <span className="text-base font-black text-white">{p.name}</span>
                                        <Icon className={`w-5 h-5 ${p.highlight ? "text-amber-400" : "text-blue-400"}`} />
                                    </div>
                                    <div className="mb-5">
                                        <div className="text-2xl sm:text-3xl font-black text-white">{p.price}</div>
                                        <div className="text-xs text-slate-400 font-semibold mt-0.5">{p.period}</div>
                                    </div>
                                    <ul className="space-y-2.5 mb-6">
                                        {p.features.map((f, i) => (
                                            <li key={i} className="flex items-start gap-2 text-xs text-slate-300">
                                                <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                                                <span>{f}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>

                                <Link
                                    href={p.href}
                                    className={`w-full py-2.5 px-4 rounded-xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all ${
                                        p.highlight
                                            ? "bg-gradient-to-r from-amber-500 to-orange-600 text-slate-950 hover:from-amber-400 hover:to-orange-500"
                                            : "bg-white/5 hover:bg-white/10 text-white border border-white/10"
                                    }`}
                                >
                                    <span>{p.cta}</span>
                                    <ArrowRight className="w-3.5 h-3.5" />
                                </Link>
                            </div>
                        )
                    })}
                </div>
            </div>
        </section>
    )
}
