import Link from "next/link"
import { getLocale } from "next-intl/server"
import { ArrowLeft, ShieldCheck } from "lucide-react"

export default async function PoliciesPage() {
    const locale = await getLocale()
    const isEn = locale === "en"
    const isRu = locale === "ru"

    return (
        <div className="min-h-screen bg-[#020617] text-slate-200 py-24 px-4">
            <div className="max-w-3xl mx-auto space-y-8">
                <Link href="/" className="inline-flex items-center gap-2 text-xs font-bold text-blue-400 hover:text-blue-300">
                    <ArrowLeft className="w-4 h-4" />
                    <span>{isEn ? "Back to Home" : isRu ? "На главную" : "На головну"}</span>
                </Link>

                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-500/15 border border-blue-500/30 flex items-center justify-center text-blue-400">
                        <ShieldCheck className="w-5 h-5" />
                    </div>
                    <h1 className="text-3xl font-black text-white">
                        {isEn ? "Payment, Refund & Acceptable Use Policies" : isRu ? "Политика оплаты, возвратов и использования" : "Політика оплати, повернень та використання"}
                    </h1>
                </div>

                <div className="rounded-3xl border border-white/10 bg-[#0B1120] p-6 sm:p-8 space-y-6 text-sm leading-relaxed text-slate-300">
                    <p className="text-xs text-slate-500">
                        {isEn ? "Last updated: December 2026" : isRu ? "Последнее обновление: Декабрь 2026" : "Останнє оновлення: Грудень 2026"}
                    </p>

                    <section className="space-y-2">
                        <h2 className="text-base font-bold text-white">
                            {isEn ? "1. Refund Policy" : isRu ? "1. Политика возврата средств" : "1. Політика повернення коштів"}
                        </h2>
                        <p>
                            {isEn
                                ? "Because a free Demo (Levels 0–1, 53 lessons, project preview, and demo interview) is available without a credit card before purchase, paid plans (Base, Pro) are eligible for a full refund within 7 calendar days if less than 20% of paid-level tasks have been submitted. Contact us via the Support Chat on the platform or our official Telegram bot with your order details."
                                : isRu
                                ? "Поскольку до оплаты доступно бесплатное Demo (уровни 0–1, 53 урока), возврат средств за тарифы Base и Pro возможен в течение 7 календарных дней при условии, что пройдено менее 20% платных заданий. Обращайтесь через чат поддержки на сайте или официальный Telegram-бот."
                                : "Оскільки до оплати доступне безкоштовне Demo (рівні 0–1, 53 уроки), повернення коштів за тарифи Base та Pro можливе протягом 7 календарних днів за умови, що пройдено менше 20% платних завдань. Звертайтеся через чат підтримки на сайті або офіційний Telegram-бот."}
                        </p>
                    </section>

                    <section className="space-y-2">
                        <h2 className="text-base font-bold text-white">
                            {isEn ? "2. Mentor Review SLA" : isRu ? "2. Сроки проверки ментором (SLA)" : "2. Терміни перевірки ментором (SLA)"}
                        </h2>
                        <p>
                            {isEn
                                ? "Code submissions on Base and Pro plans are reviewed by practicing Senior QA mentors within 24–48 business hours. B2B Team plans include priority review within 12 hours."
                                : isRu
                                ? "Решения на тарифах Base и Pro проверяются менторами в течение 24–48 рабочих часов. B2B-лицензия включает приоритетное ревью до 12 часов."
                                : "Рішення на тарифах Base та Pro перевіряються менторами протягом 24–48 робочих годин. B2B-ліцензія включає пріоритетне рев'ю до 12 годин."}
                        </p>
                    </section>

                    <section className="space-y-2">
                        <h2 className="text-base font-bold text-white">
                            {isEn ? "3. Acceptable Use" : isRu ? "3. Правила использования" : "3. Правила використання"}
                        </h2>
                        <p>
                            {isEn
                                ? "Automated scraping, attempting to bypass sandbox restrictions, or abusing test runner infrastructure is strictly prohibited and results in account suspension."
                                : isRu
                                ? "Запрещен автоматический парсинг материалов, попытки обхода ограничений песочницы и злоупотребление инфраструктурой запуска тестов."
                                : "Заборонено автоматичний парсинг матеріалів, спроби обходу обмежень пісочниці та зловживання інфраструктурою запуску тестів."}
                        </p>
                    </section>
                </div>
            </div>
        </div>
    )
}
