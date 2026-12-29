import { publicMetadata } from "@/lib/seo"
import Link from "next/link"
import { getLocale } from "next-intl/server"
import { ArrowLeft, ShieldCheck } from "lucide-react"

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
    const { locale } = await params
    const title = locale === "en" ? "Payment, Refund & Acceptable Use Policies" : locale === "ru" ? "Политика оплаты, возвратов и использования" : "Політика оплати, повернень та використання"
    return publicMetadata(locale, "/legal/policies", title, title + " | IT Playwright")
}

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
                            {isEn ? "1. Refund Policy (Base Lifetime & Pro Subscription)" : isRu ? "1. Политика возврата средств (Base и подписка Pro)" : "1. Політика повернення коштів (Base та підписка Pro)"}
                        </h2>
                        <p>
                            {isEn
                                ? "Because a free Demo (Level 0 and the first 8 lessons of Level 1, project preview, and demo interview) is available without a credit card before purchase, paid plans are eligible for a full refund within 7 calendar days of payment if less than 20% of paid-level tasks have been submitted."
                                : isRu
                                ? "Поскольку до оплаты доступно бесплатное Demo (уровень 0 и первые 8 уроков уровня 1), полный возврат средств за платные тарифы возможен в течение 7 календарных дней с момента оплаты при условии, что отправлено менее 20% платных заданий."
                                : "Оскільки до оплати доступне безкоштовне Demo (рівень 0 і перші 8 уроків рівня 1), повне повернення коштів за платні тарифи можливе протягом 7 календарних днів з моменту оплати за умови, що надіслано менше 20% платних завдань."}
                        </p>
                        <ul className="list-disc pl-5 space-y-1.5 text-slate-300">
                            <li>
                                {isEn
                                    ? "Base (one-time payment, lifetime access): full refund within 7 calendar days if < 20% of paid tasks are submitted. After 7 days or ≥ 20% completion, the payment is non-refundable and access remains active for the operational lifetime of the platform (including up to 30 mentor PR reviews)."
                                    : isRu
                                    ? "Base (разовый платёж, пожизненный доступ): возврат в течение 7 календарных дней при прохождении < 20% платных задач. По истечении 7 дней или выполнении ≥ 20% задач средства не возвращаются, а доступ остаётся на весь срок работы платформы (включая до 30 PR-ревью ментором)."
                                    : "Base (разовий платіж, довічний доступ): повернення протягом 7 календарних днів за умови виконання < 20% платних задач. Після 7 днів або виконання ≥ 20% задач кошти не повертаються, а доступ зберігається на весь термін роботи платформи (включно з лімітом до 30 PR-рев'ю ментором)."}
                            </li>
                            <li>
                                {isEn
                                    ? "Pro (monthly subscription): you may cancel auto-renewal at any time before the next billing date. A refund for the current billing cycle is available within 7 calendar days of charge if < 20% of paid tasks were submitted during that period; partial refunds for unused days after 7 days are not provided."
                                    : isRu
                                    ? "Pro (ежемесячная подписка): отменить автопродление можно в любой момент до следующей даты списания. Возврат за текущий оплаченный месяц возможен в течение 7 календарных дней при прохождении < 20% платных задач; частичный возврат за неиспользованные дни после 7 дней не производится."
                                    : "Pro (щомісячна підписка): скасувати автопродовження можна в будь-який момент до наступної дати списання. Повернення за поточний оплачений місяць можливе протягом 7 календарних днів за умови виконання < 20% платних задач; часткове повернення за невикористані дні після 7 днів не здійснюється."}
                            </li>
                        </ul>
                        <p>
                            {isEn
                                ? "To request a refund, contact us via the Support Chat on the platform or our official Telegram bot with your order details."
                                : isRu
                                ? "Для оформления возврата напишите в чат поддержки на платформе или в официальный Telegram-бот, указав детали заказа."
                                : "Для оформлення повернення напишіть у чат підтримки на платформі або в офіційний Telegram-бот, вказавши деталі замовлення."}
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
