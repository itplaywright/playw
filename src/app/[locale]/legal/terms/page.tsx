import { publicMetadata } from "@/lib/seo"
import Link from "next/link"
import { getLocale } from "next-intl/server"
import { ArrowLeft, FileText } from "lucide-react"

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
    const { locale } = await params
    const title = locale === "en" ? "Terms of Service" : locale === "ru" ? "Условия использования" : "Умови використання"
    return publicMetadata(locale, "/legal/terms", title, title + " | IT Playwright")
}

export default async function TermsPage() {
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
                        <FileText className="w-5 h-5" />
                    </div>
                    <h1 className="text-3xl font-black text-white">
                        {isEn ? "Terms of Service" : isRu ? "Условия использования" : "Умови використання"}
                    </h1>
                </div>

                <div className="rounded-3xl border border-white/10 bg-[#0B1120] p-6 sm:p-8 space-y-6 text-sm leading-relaxed text-slate-300">
                    <p className="text-xs text-slate-500">
                        {isEn ? "Last updated: December 2026" : isRu ? "Последнее обновление: Декабрь 2026" : "Останнє оновлення: Грудень 2026"}
                    </p>

                    <section className="space-y-2">
                        <h2 className="text-base font-bold text-white">
                            {isEn ? "1. Platform Access & Accounts" : isRu ? "1. Доступ и аккаунты" : "1. Доступ до платформи та акаунти"}
                        </h2>
                        <p>
                            {isEn
                                ? "Individual plans (Demo, Base, Pro) grant access strictly to a single user account. Account sharing across multiple individuals is prohibited. Team usage requires a B2B Team License."
                                : isRu
                                ? "Индивидуальные тарифы (Demo, Base, Pro) предоставляют доступ строго одному пользователю. Передача аккаунта третьим лицам запрещена. Для команд предусмотрена B2B-лицензия."
                                : "Індивідуальні тарифи (Demo, Base, Pro) надають доступ суворо одному користувачу. Передача акаунту іншим особам заборонена. Для команд передбачена B2B-ліцензія."}
                        </p>
                    </section>

                    <section className="space-y-2">
                        <h2 className="text-base font-bold text-white">
                            {isEn ? "2. Intellectual Property" : isRu ? "2. Интеллектуальная собственность" : "2. Інтелектуальна власність"}
                        </h2>
                        <p>
                            {isEn
                                ? "All curriculum materials, tasks, Jira project specifications, and interactive challenges are the intellectual property of Playwright Platform. Code you write in your solutions remains yours and may be used in your personal GitHub portfolio."
                                : isRu
                                ? "Все учебные материалы, задания и спецификации проектов являются интеллектуальной собственностью Playwright Platform. Написанный вами код решений принадлежит вам и может использоваться в вашем GitHub-портфолио."
                                : "Усі навчальні матеріали, завдання та специфікації проєктів є інтелектуальною власністю Playwright Platform. Код ваших рішень належить вам і може використовуватися у вашому GitHub-портфоліо."}
                        </p>
                    </section>

                    <section className="space-y-2">
                        <h2 className="text-base font-bold text-white">
                            {isEn ? "3. Subscriptions & Lifetime Access" : isRu ? "3. Подписки и пожизненный доступ" : "3. Підписки та довічний доступ"}
                        </h2>
                        <p>
                            {isEn
                                ? "Pro subscriptions renew monthly and can be cancelled anytime from your personal cabinet. Access remains active until the end of the paid billing period. The Base plan grants individual access for the operational lifetime of the platform (including up to 30 mentor PR reviews)."
                                : isRu
                                ? "Подписка Pro продлевается ежемесячно и может быть отменена в любой момент в личном кабинете. Доступ сохраняется до конца оплаченного периода. Тариф Base предоставляет индивидуальный доступ на весь срок работы платформы (включая до 30 ревью PR ментором)."
                                : "Підписка Pro поновлюється щомісяця і може бути скасована в будь-який момент в особистому кабінеті. Доступ зберігається до завершення оплаченого періоду. Тариф Base надає індивідуальний доступ на весь термін роботи платформи (включно з до 30 рев'ю PR ментором)."}
                        </p>
                    </section>

                    <section className="space-y-2">
                        <h2 className="text-base font-bold text-white">
                            {isEn ? "4. Payment Terms & Refunds" : isRu ? "4. Условия оплаты и возврат средств" : "4. Умови оплати та повернення коштів"}
                        </h2>
                        <p>
                            {isEn
                                ? "All payments are processed in UAH (or equivalent) via secure payment gateways. Refunds for Base and Pro plans are available within 7 calendar days of purchase if fewer than 20% of paid-level tasks have been submitted. See full details in our "
                                : isRu
                                ? "Оплата производится через защищённые платёжные шлюзы. Возврат средств за тарифы Base и Pro возможен в течение 7 календарных дней с момента покупки, если отправлено менее 20% платных заданий. Подробнее в разделе "
                                : "Оплата здійснюється через захищені платіжні сервіси. Повернення коштів за тарифи Base та Pro можливе протягом 7 календарних днів з моменту покупки, якщо надіслано менше 20% платних завдань. Детальніше у розділі "}
                            <Link href="/legal/policies" className="text-blue-400 hover:underline">
                                {isEn ? "Payment & Refund Policies" : isRu ? "Политика оплаты и возвратов" : "Політика оплати та повернень"}
                            </Link>.
                        </p>
                    </section>
                </div>
            </div>
        </div>
    )
}
