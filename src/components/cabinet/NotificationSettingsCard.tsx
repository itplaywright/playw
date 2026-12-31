"use client"

import { useEffect, useState } from "react"
import { useLocale } from "next-intl"
import { Bell, Mail, Send } from "lucide-react"
import { toast } from "sonner"

interface NotificationSettingsCardProps {
    initialEmail: boolean
    initialTelegram: boolean
    initialLearningReminders: boolean
    initialEmailReminders: boolean
    daily: boolean
    hasTelegram: boolean
    userId: string
}

const copy = {
    uk: {
        daily: "Щодня після 24 годин без активності. Якщо обрано обидва канали, нагадування прийде лише в Telegram.",
        reminders: "Нагадування про навчання",
        remindersDesc: "Після 3 і 7 днів перерви. Якщо обрано обидва канали, нагадування прийде лише в Telegram.",
        title: "Сповіщення",
        subtitle: "Оберіть, куди отримувати відповіді ментора та важливі оновлення",
        emailLabel: "Email-сповіщення",
        emailDesc: "Листи про перевірку завдань і нові коментарі ментора",
        tgLabel: "Telegram-бот",
        tgDesc: "Миттєві повідомлення в Telegram після перевірки коду",
        tgLink: "Підключити Telegram",
        tgDisconnected: "Після першого підключення нагадування про навчання ввімкнуться автоматично. Їх можна вимкнути вище.",
        saved: "Налаштування збережено",
        error: "Не вдалося зберегти налаштування",
    },
    ru: {
        daily: "Ежедневно после 24 часов без активности. Если выбраны оба канала, напоминание придёт только в Telegram.",
        reminders: "Напоминания об обучении",
        remindersDesc: "После 3 и 7 дней перерыва. Если выбраны оба канала, напоминание придёт только в Telegram.",
        title: "Уведомления",
        subtitle: "Выберите, куда получать ответы ментора и важные обновления",
        emailLabel: "Email-уведомления",
        emailDesc: "Письма о проверке заданий и новых комментариях ментора",
        tgLabel: "Telegram-бот",
        tgDesc: "Мгновенные сообщения в Telegram после проверки кода",
        tgLink: "Подключить Telegram",
        tgDisconnected: "При первом подключении напоминания об обучении включатся автоматически. Их можно отключить выше.",
        saved: "Настройки сохранены",
        error: "Не удалось сохранить настройки",
    },
    en: {
        daily: "Daily after 24 hours of inactivity. If both channels are selected, reminders go to Telegram only.",
        reminders: "Learning reminders",
        remindersDesc: "After 3 and 7 days away. If both channels are selected, reminders go to Telegram only.",
        title: "Notifications",
        subtitle: "Choose how you want to receive mentor feedback and updates",
        emailLabel: "Email notifications",
        emailDesc: "Emails about task reviews and new mentor comments",
        tgLabel: "Telegram bot",
        tgDesc: "Instant messages in Telegram when your code is reviewed",
        tgLink: "Connect Telegram",
        tgDisconnected: "Learning reminders turn on automatically when you first connect Telegram. You can turn them off above.",
        saved: "Settings saved",
        error: "Failed to save settings",
    },
}

export default function NotificationSettingsCard({
    initialEmail,
    initialTelegram,
    initialLearningReminders,
    initialEmailReminders,
    daily,
    hasTelegram: initialHasTelegram,
    userId,
}: NotificationSettingsCardProps) {
    const locale = useLocale()
    const t = copy[locale as keyof typeof copy] || copy.uk
    const [notifyEmail, setNotifyEmail] = useState(initialEmail)
    const [notifyTelegram, setNotifyTelegram] = useState(initialTelegram)
    const [notifyLearningReminders, setNotifyLearningReminders] = useState(initialLearningReminders)
    const [emailLearningReminders, setEmailLearningReminders] = useState(initialEmailReminders)
    const [hasTelegram, setHasTelegram] = useState(initialHasTelegram)
    const telegramEnabled = hasTelegram && notifyTelegram
    const [saving, setSaving] = useState(false)

    useEffect(() => {
        if (hasTelegram) return
        const controller = new AbortController()
        const refreshTelegram = async () => {
            try {
                const response = await fetch("/api/user/notifications", {
                    cache: "no-store", signal: controller.signal,
                })
                if (!response.ok) return
                const settings = await response.json()
                if (!settings.hasTelegram || controller.signal.aborted) return
                setNotifyTelegram(settings.notifyTelegram)
                setNotifyLearningReminders(settings.notifyLearningReminders)
                setHasTelegram(true)
            } catch {
                // Retry on the next focus if the connection was interrupted.
            }
        }
        window.addEventListener("focus", refreshTelegram)
        return () => {
            controller.abort()
            window.removeEventListener("focus", refreshTelegram)
        }
    }, [hasTelegram])

    const toggle = async (field: "notifyEmail" | "notifyTelegram" | "notifyLearningReminders" | "emailLearningReminders", nextVal: boolean) => {
        const setters = { notifyEmail: setNotifyEmail, notifyTelegram: setNotifyTelegram, notifyLearningReminders: setNotifyLearningReminders, emailLearningReminders: setEmailLearningReminders }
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

                <fieldset className="rounded-2xl border border-border bg-secondary/30 p-4">
                    <legend className="px-1 text-sm font-bold">{t.reminders}</legend>
                    <p className="text-xs text-muted-foreground">{daily ? t.daily : t.remindersDesc}</p>
                    <div className="mt-3 flex flex-wrap gap-5 text-sm">
                        <label className="flex items-center gap-2 has-disabled:opacity-50">
                            <input type="checkbox" className="size-5 accent-blue-600"
                                checked={notifyEmail && emailLearningReminders} disabled={saving || !notifyEmail}
                                onChange={event => void toggle("emailLearningReminders", event.target.checked)} />
                            Email
                        </label>
                        <label className="flex items-center gap-2 has-disabled:opacity-50">
                            <input type="checkbox" className="size-5 accent-blue-600"
                                checked={telegramEnabled && notifyLearningReminders} disabled={saving || !telegramEnabled}
                                onChange={event => void toggle("notifyLearningReminders", event.target.checked)} />
                            Telegram
                        </label>
                    </div>
                </fieldset>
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
