"use client"

import Link from "next/link"
import { aiFeature } from "@/lib/ai-module"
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
            why: locale === "en" ? "Test the browser IDE before paying" : locale === "ru" ? "Протестируйте IDE до оплаты" : "Протестуйте IDE до оплати",
            icon: Terminal,
            border: "border-white/10",
            features: locale === "en"
                ? ["Level 0 + first 8 lessons of Level 1 + Mentor review", "Jira board preview (read-only)", "Demo interview (2 questions)"]
                : locale === "ru"
                ? ["Уровень 0 + первые 8 уроков уровня 1 + ревью ментором", "Просмотр Jira-доски (без сдачи)", "Демо-интервью (2 вопроса)"]
                : ["Рівень 0 + перші 8 уроків рівня 1 + рев'ю ментором", "Перегляд Jira-дошки (без здачі)", "Демо-співбесіда (2 питання)"],
            cta: locale === "en" ? "Start Free" : locale === "ru" ? "Начать бесплатно" : "Почати безкоштовно",
            href: "/register",
            highlight: false,
        },
        {
            id: "base",
            name: locale === "en" ? "Base Course" : "Курс Base",
            price: locale === "en" ? "$150" : "6 000 ₴",
            period: locale === "en" ? "one-time • lifetime (1 user)" : locale === "ru" ? "разово • навсегда (1 чел.)" : "разово • назавжди (1 особа)",
            why: locale === "en" ? "Pays off from month 4 • No recurring bills" : locale === "ru" ? "Окупается с 4-го месяца • Без подписок" : "Окупається з 4-го місяця • Без підписок",
            icon: Shield,
            border: "border-blue-500/40",
            features: locale === "en"
                ? ["Lifetime access to all 10 levels (150+ tasks)", "Jira sprints + Mentor PR review (up to 30 PRs)", "Interview simulator + Verified Certificate"]
                : locale === "ru"
                ? ["Пожизненный доступ ко всем 10 уровням", "Jira-спринты + ревью ментором (до 30 PR)", "Симулятор интервью + Сертификат"]
                : ["Довічний доступ до всіх 10 рівнів", "Jira-спринти + рев'ю ментором (до 30 PR)", "Симулятор співбесіди + Сертифікат"],
            cta: locale === "en" ? "Buy Base (Lifetime)" : locale === "ru" ? "Купить Base (Навсегда)" : "Купити Base (Назавжди)",
            href: "/checkout?productId=2",
            highlight: false,
        },
        {
            id: "pro",
            name: locale === "en" ? "Pro Subscription" : locale === "ru" ? "Подписка Pro" : "Підписка Pro",
            price: locale === "en" ? "$50" : "2 000 ₴",
            period: locale === "en" ? "/ month • cancel anytime" : locale === "ru" ? "/ месяц • отмена в 1 клик" : "/ місяць • скасування в 1 клік",
            why: locale === "en" ? "Best for 1–2 month intensive prep" : locale === "ru" ? "Выгодно для интенсива на 1–2 месяца" : "Вигідно для інтенсиву на 1–2 місяці",
            icon: Crown,
            border: "border-amber-500/50",
            features: locale === "en"
                ? ["All 10 levels & Jira sprints while active", "Unlimited Mentor PR reviews + TG alerts", "Live Coding + Mock Interview + Certificate"]
                : locale === "ru"
                ? ["Все 10 уровней и Jira на время подписки", "Безлимитное ревью PR + TG уведомления", "Live Coding + Интервью + Сертификат"]
                : ["Усі 10 рівнів та Jira на час підписки", "Безлімітне рев'ю PR + TG сповіщення", "Live Coding + Співбесіда + Сертифікат"],
            cta: locale === "en" ? "Subscribe Pro" : locale === "ru" ? "Оформить Pro" : "Оформити Pro",
            href: "/checkout?productId=3",
            highlight: true,
        },
        {
            id: "b2b",
            name: locale === "en" ? "B2B Team" : locale === "ru" ? "B2B Лицензия" : "B2B Ліцензія",
            price: locale === "en" ? "$500" : "20 000 ₴",
            period: locale === "en" ? "/ month (up to 10 seats)" : locale === "ru" ? "/ мес. (до 10 мест)" : "/ міс. (до 10 місць)",
            why: locale === "en" ? "Corporate invoicing & Team Lead analytics" : locale === "ru" ? "Безналичный расчёт и аналитика команды" : "Безготівковий розрахунок та аналітика",
            icon: Users,
            border: "border-purple-500/30",
            features: locale === "en"
                ? ["Up to 10 QA engineers", "Team Lead progress dashboard", "Priority <12h mentor review SLA"]
                : locale === "ru"
                ? ["До 10 QA-инженеров", "Панель аналитики для тимлида", "Приоритетное ревью <12ч"]
                : ["До 10 QA-інженерів", "Панель аналітики для тімліда", "Пріоритетне рев'ю <12 год"],
            cta: locale === "en" ? "For Teams" : locale === "ru" ? "Для команд" : "Для команд",
            href: "/pricing",
            highlight: false,
        },
    ]

    const heading = locale === "en" ? "Transparent Plans" : locale === "ru" ? "Прозрачные тарифы" : "Прозорі тарифи"
    const subheading = locale === "en"
        ? "Choose monthly flexibility (Pro) for fast 1–2 month prep, or lifetime individual access (Base) with no recurring payments."
        : locale === "ru"
        ? "Выбирайте гибкую подписку Pro для быстрого интенсива на 1–2 месяца или разовый доступ Base навсегда без ежемесячных списаний."
        : "Обирайте гнучку підписку Pro для швидкого інтенсиву на 1–2 місяці або разовий доступ Base назавжди без щомісячних списань."

    return (
        <section id="pricing-preview" className="py-20 bg-[#020617] border-b border-white/5">
            <div className="container mx-auto px-4 max-w-7xl">
                <div className="text-center max-w-3xl mx-auto mb-12">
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
                                    <div className="flex items-center justify-between mb-3">
                                        <span className="text-base font-black text-white">{p.name}</span>
                                        <Icon className={`w-5 h-5 ${p.highlight ? "text-amber-400" : "text-blue-400"}`} />
                                    </div>
                                    <div className="mb-3">
                                        <div className="text-2xl sm:text-3xl font-black text-white">{p.price}</div>
                                        <div className="text-xs text-slate-400 font-semibold mt-0.5">{p.period}</div>
                                    </div>
                                    <div className="mb-5 px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/10 text-[11px] font-bold text-blue-300">
                                        {p.why}
                                    </div>
                                    <ul className="space-y-2.5 mb-6">
                                        {[...p.features, aiFeature(locale, p.id === "demo")].map((f, i) => (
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
