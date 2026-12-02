import Link from "next/link"
import { getLocale } from "next-intl/server"
import { ArrowLeft, Shield } from "lucide-react"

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
                    <p className="text-xs text-slate-500">Last updated: December 2026</p>

                    <section className="space-y-2">
                        <h2 className="text-base font-bold text-white">1. Data We Collect</h2>
                        <p>
                            {isEn
                                ? "We collect only the data necessary to provide access to Playwright Platform: your name, email address, authentication metadata (GitHub/Email), learning progress, code submissions, and optional support chat messages."
                                : isRu
                                ? "Мы собираем только данные, необходимые для работы на платформе: имя, email, данные авторизации, прогресс обучения, отправленные решения и сообщения в чате поддержки."
                                : "Ми збираємо лише дані, необхідні для роботи платформи: ваше ім'я, email, дані авторизації, навчальний прогрес, надіслані рішення та повідомлення в чаті підтримки."}
                        </p>
                    </section>

                    <section className="space-y-2">
                        <h2 className="text-base font-bold text-white">2. How We Use Your Data</h2>
                        <p>
                            {isEn
                                ? "Your data is used to authenticate your account, evaluate submitted code, issue verified certificates, send mentor review notifications (via email or Telegram when connected), and process subscription access."
                                : isRu
                                ? "Данные используются для авторизации, проверки кода ментором, выдачи именных сертификатов, отправки уведомлений о ревью и управления доступом к тарифам."
                                : "Дані використовуються для авторизації, перевірки коду ментором, видачі іменних сертифікатів, надсилання сповіщень про рев'ю та керування доступом до тарифів."}
                        </p>
                    </section>

                    <section className="space-y-2">
                        <h2 className="text-base font-bold text-white">3. Data Retention & Deletion</h2>
                        <p>
                            {isEn
                                ? "We never sell your personal data to third parties. You may request export or permanent deletion of your account and all associated submissions at any time by contacting docs@itplatform.com."
                                : isRu
                                ? "Мы не продаём персональные данные третьим лицам. Вы можете запросить экспорт или полное удаление аккаунта в любой момент, написав на docs@itplatform.com."
                                : "Ми не продаємо персональні дані третім особам. Ви можете запросити експорт або повне видалення акаунту в будь-який момент, написавши на docs@itplatform.com."}
                        </p>
                    </section>
                </div>
            </div>
        </div>
    )
}
