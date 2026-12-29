import { publicMetadata } from "@/lib/seo"
import Link from "next/link"
import { getLocale } from "next-intl/server"
import { ArrowLeft, Shield } from "lucide-react"

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
    const { locale } = await params
    const title = locale === "en" ? "Privacy Policy" : locale === "ru" ? "Политика конфиденциальности" : "Політика конфіденційності"
    return publicMetadata(locale, "/legal/privacy", title, title + " | IT Playwright")
}

export default async function PrivacyPage() {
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
                        <Shield className="w-5 h-5" />
                    </div>
                    <h1 className="text-3xl font-black text-white">
                        {isEn ? "Privacy Policy" : isRu ? "Политика конфиденциальности" : "Політика конфіденційності"}
                    </h1>
                </div>

                <div className="rounded-3xl border border-white/10 bg-[#0B1120] p-6 sm:p-8 space-y-6 text-sm leading-relaxed text-slate-300">
                    <p className="text-xs text-slate-500">
                        {isEn ? "Last updated: December 2026" : isRu ? "Последнее обновление: Декабрь 2026" : "Останнє оновлення: Грудень 2026"}
                    </p>

                    <section className="space-y-2">
                        <h2 className="text-base font-bold text-white">
                            {isEn ? "1. Data We Collect" : isRu ? "1. Какие данные мы собираем" : "1. Які дані ми збираємо"}
                        </h2>
                        <p>
                            {isEn
                                ? "We collect only the data necessary to provide access to Playwright Platform: your name, email address, authentication metadata (GitHub/Email), learning progress, code submissions, and optional support chat messages."
                                : isRu
                                ? "Мы собираем только данные, необходимые для работы на платформе: имя, email, данные авторизации, прогресс обучения, отправленные решения и сообщения в чате поддержки."
                                : "Ми збираємо лише дані, необхідні для роботи платформи: ваше ім'я, email, дані авторизації, навчальний прогрес, надіслані рішення та повідомлення в чаті підтримки."}
                        </p>
                    </section>

                    <section className="space-y-2">
                        <h2 className="text-base font-bold text-white">
                            {isEn ? "2. How We Use Your Data" : isRu ? "2. Как мы используем данные" : "2. Як ми використовуємо дані"}
                        </h2>
                        <p>
                            {isEn
                                ? "Your data is used to authenticate your account, evaluate submitted code, issue verified certificates, send mentor review notifications (via email or Telegram when connected), and process subscription access."
                                : isRu
                                ? "Данные используются для авторизации, проверки кода ментором, выдачи именных сертификатов, отправки уведомлений о ревью и управления доступом к тарифам."
                                : "Дані використовуються для авторизації, перевірки коду ментором, видачі іменних сертифікатів, надсилання сповіщень про рев'ю та керування доступом до тарифів."}
                        </p>
                    </section>

                    <section className="space-y-2">
                        <h2 className="text-base font-bold text-white">
                            {isEn ? "3. Third-Party Services" : isRu ? "3. Сервисы третьих сторон" : "3. Сервіси третіх сторін"}
                        </h2>
                        <p>
                            {isEn
                                ? "To operate the platform, we use trusted infrastructure providers: cloud hosting and edge routing (Vercel), managed MySQL database hosting, payment processing gateways, and optional Telegram Bot API for review notifications. These providers process data strictly under their security and privacy commitments."
                                : isRu
                                ? "Для работы платформы используются надёжные инфраструктурные провайдеры: облачный хостинг (Vercel), хостинг базы данных MySQL, платёжные провайдеры и Telegram Bot API (по вашему желанию для уведомлений)."
                                : "Для роботи платформи використовуються надійні інфраструктурні провайдери: хмарний хостинг (Vercel), хостинг бази даних MySQL, платіжні сервіси та Telegram Bot API (за вашим бажанням для сповіщень)."}
                        </p>
                    </section>

                    <section className="space-y-2">
                        <h2 className="text-base font-bold text-white">
                            {isEn ? "4. Payments & Refunds" : isRu ? "4. Оплата и возврат средств" : "4. Оплата та повернення коштів"}
                        </h2>
                        <p>
                            {isEn
                                ? "Payment details are processed securely by our payment partners; we do not store raw card numbers. Full payment and refund conditions are described in our "
                                : isRu
                                ? "Платёжные данные обрабатываются платёжными провайдерами; мы не храним номера банковских карт. Подробные условия оплаты и возврата описаны в разделе "
                                : "Платіжні дані обробляються платіжними сервісами; ми не зберігаємо номери банківських карток. Детальні умови оплати та повернення описані в розділі "}
                            <Link href="/legal/policies" className="text-blue-400 hover:underline">
                                {isEn ? "Payment & Refund Policies" : isRu ? "Политика оплаты и возвратов" : "Політика оплати та повернень"}
                            </Link>.
                        </p>
                    </section>

                    <section className="space-y-2">
                        <h2 className="text-base font-bold text-white">
                            {isEn ? "5. Data Retention & Deletion" : isRu ? "5. Хранение и удаление данных" : "5. Зберігання та видалення даних"}
                        </h2>
                        <p>
                            {isEn
                                ? "We never sell your personal data to third parties. You may request export or permanent deletion of your account and all associated submissions at any time via the Support Chat on the platform or our official Telegram bot."
                                : isRu
                                ? "Мы не продаём персональные данные третьим лицам. Вы можете запросить экспорт или полное удаление аккаунта в любой момент через чат поддержки на сайте или официальный Telegram-бот."
                                : "Ми не продаємо персональні дані третім особам. Ви можете запросити експорт або повне видалення акаунту в будь-який момент через чат підтримки на сайті або офіційний Telegram-бот."}
                        </p>
                    </section>
                </div>
            </div>
        </div>
    )
}
