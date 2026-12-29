"use client"

import { useState } from "react"
import { useLocale } from "next-intl"
import { Bell, Mail, Send } from "lucide-react"
import { toast } from "sonner"

interface NotificationSettingsCardProps {
    initialEmail: boolean
    initialTelegram: boolean
    initialLearningReminders: boolean
    hasTelegram: boolean
    userId: string
}

const copy = {
    uk: {
        reminders: "Нагадування про навчання",
        remindersDesc: "Після перерви або завершення демо. У підключений Telegram або на email за вашими налаштуваннями.",
        title: "Сповіщення",
        subtitle: "Оберіть, куди отримувати відповіді ментора та важливі оновлення",
        emailLabel: "Email-сповіщення",
        emailDesc: "Листи про перевірку завдань і нові коментарі ментора",
        tgLabel: "Telegram-бот",
        tgDesc: "Миттєві повідомлення в Telegram після перевірки коду",
        tgLink: "Підключити Telegram",
        tgDisconnected: "Підключіть бота, щоб отримувати сповіщення.",
        saved: "Налаштування збережено",
        error: "Не вдалося зберегти налаштування",
    },
    ru: {
        reminders: "Напоминания об обучении",
        remindersDesc: "После перерыва или завершения демо. В подключённый Telegram или на email по вашим настройкам.",
        title: "Уведомления",
        subtitle: "Выберите, куда получать ответы ментора и важные обновления",
        emailLabel: "Email-уведомления",
        emailDesc: "Письма о проверке заданий и новых комментариях ментора",
        tgLabel: "Telegram-бот",
        tgDesc: "Мгновенные сообщения в Telegram после проверки кода",
        tgLink: "Подключить Telegram",
        tgDisconnected: "Подключите бота, чтобы получать уведомления.",
        saved: "Настройки сохранены",
        error: "Не удалось сохранить настройки",
    },
    en: {
        reminders: "Learning reminders",
        remindersDesc: "After a break or demo completion. Delivered via your connected Telegram or email according to your settings.",
        title: "Notifications",
        subtitle: "Choose how you want to receive mentor feedback and updates",
        emailLabel: "Email notifications",
        emailDesc: "Emails about task reviews and new mentor comments",
        tgLabel: "Telegram bot",
        tgDesc: "Instant messages in Telegram when your code is reviewed",
        tgLink: "Connect Telegram",
        tgDisconnected: "Connect the bot to receive notifications.",
        saved: "Settings saved",
        error: "Failed to save settings",
    },
}

export default function NotificationSettingsCard({
    initialEmail,
    initialTelegram,
    initialLearningReminders,
    hasTelegram,
    userId,
}: NotificationSettingsCardProps) {
    const locale = useLocale()
    const t = copy[locale as keyof typeof copy] || copy.uk
    const [notifyEmail, setNotifyEmail] = useState(initialEmail)
    const [notifyTelegram, setNotifyTelegram] = useState(initialTelegram)
    const [notifyLearningReminders, setNotifyLearningReminders] = useState(initialLearningReminders)
    const telegramEnabled = hasTelegram && notifyTelegram
    const [saving, setSaving] = useState(false)

    const toggle = async (field: "notifyEmail" | "notifyTelegram" | "notifyLearningReminders", nextVal: boolean) => {
        const setters = { notifyEmail: setNotifyEmail, notifyTelegram: setNotifyTelegram, notifyLearningReminders: setNotifyLearningReminders }
        setters[field](nextVal)

        setSaving(true)
        try {
            const res = await fetch("/api/user/notifications", {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ [field]: nextVal }),
            })
            if (!res.ok) throw new Error()
            toast.success(t.saved)
        } catch {
            setters[field](!nextVal)
            toast.error(t.error)
        } finally {
            setSaving(false)
        }
    }

    return (
        <div className="mb-6 rounded-3xl border border-border bg-card p-6 md:p-8 shadow-sm space-y-5">
                <div>
                    <h2 className="text-xl font-black text-foreground flex items-center gap-2.5">
                        <Bell className="w-5 h-5 text-blue-500" />
                        {t.title}
                    </h2>
                    <p className="text-sm text-muted-foreground mt-1">{t.subtitle}</p>
                </div>

                <label className="flex items-center justify-between gap-4 rounded-2xl border border-border bg-secondary/30 p-4">
                    <span>
                        <span className="block text-sm font-bold">{t.reminders}</span>
                        <span className="block text-xs text-muted-foreground">{t.remindersDesc}</span>
                    </span>
                    <input type="checkbox" role="switch" className="size-5 shrink-0 accent-blue-600"
                        checked={notifyLearningReminders} disabled={saving}
                        onChange={event => void toggle("notifyLearningReminders", event.target.checked)} />
                </label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-center justify-between gap-4 p-4 rounded-2xl border border-border bg-secondary/30">
                        <div className="flex items-start gap-3">
                            <div className="p-2.5 rounded-xl bg-blue-500/10 text-blue-500">
                                <Mail className="w-4 h-4" />
                            </div>
                            <div>
                                <div className="text-sm font-bold text-foreground">{t.emailLabel}</div>
                                <div className="text-xs text-muted-foreground mt-0.5">{t.emailDesc}</div>
                            </div>
                        </div>
                        <button
                            type="button"
                            disabled={saving}
                            onClick={() => toggle("notifyEmail", !notifyEmail)}
                            className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                                notifyEmail ? "bg-blue-600" : "bg-secondary"
                            }`}
                            aria-pressed={notifyEmail}
                        >
                            <span
                                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                                    notifyEmail ? "translate-x-5" : "translate-x-0"
                                }`}
                            />
                        </button>
                    </div>

                    <div className="flex items-center justify-between gap-4 p-4 rounded-2xl border border-border bg-secondary/30">
                        <div className="flex items-start gap-3">
                            <div className="p-2.5 rounded-xl bg-sky-500/10 text-sky-500">
                                <Send className="w-4 h-4" />
                            </div>
                            <div>
                                <div className="text-sm font-bold text-foreground">{t.tgLabel}</div>
                                <div className="text-xs text-muted-foreground mt-0.5">{hasTelegram ? t.tgDesc : t.tgDisconnected}</div>
                                {!hasTelegram && (
                                    <a
                                        href={`https://t.me/playwrightfortestbot?start=${userId}`}
                                        target="_blank"
                                        className="inline-block mt-1.5 text-xs font-bold text-sky-400 hover:underline"
                                    >
                                        {t.tgLink} →
                                    </a>
                                )}
                            </div>
                        </div>
                        <button
                            type="button"
                            disabled={saving || !hasTelegram}
                            onClick={() => toggle("notifyTelegram", !notifyTelegram)}
                            className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors disabled:cursor-not-allowed ${
                                telegramEnabled ? "bg-sky-500" : "bg-secondary"
                            }`}
                            aria-label={t.tgLabel}
                            aria-pressed={telegramEnabled}
                        >
                            <span
                                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                                    telegramEnabled ? "translate-x-5" : "translate-x-0"
                                }`}
                            />
                        </button>
                    </div>
                </div>
            </div>
    )
}
