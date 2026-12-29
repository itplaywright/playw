import { siteOrigin } from "@/lib/site-url"
type ReviewRecipient = {
    interfaceLocale: string | null
    userName: string | null
    backupName: string | null
    telegramChatId: string | null
    notifyTelegram: boolean | null
    taskTitle?: string | null
    titleRu?: string | null
    titleEn?: string | null
}

const messages = {
    uk: {
        greeting: "Привіт", student: "студенте", status: "Статус", approved: "Зараховано ментором",
        changes: "Потребує доопрацювання", feedback: "Відгук ментора", open: "Переглянути в кабінеті",
        subjects: { task: "завдання курсу", project: "проєктне завдання", interview: "співбесіда або лайв-кодинг" },
        reviewed: "Ментор перевірив вашу роботу",
    },
    ru: {
        greeting: "Здравствуйте", student: "студент", status: "Статус", approved: "Зачтено ментором",
        changes: "Требуется доработка", feedback: "Отзыв ментора", open: "Посмотреть в личном кабинете",
        subjects: { task: "задание курса", project: "проектное задание", interview: "собеседование или лайв-кодинг" },
        reviewed: "Ментор проверил вашу работу",
    },
    en: {
        greeting: "Hello", student: "student", status: "Status", approved: "Approved by your mentor",
        changes: "Changes requested", feedback: "Mentor feedback", open: "View in your dashboard",
        subjects: { task: "course exercise", project: "project task", interview: "interview or live coding" },
        reviewed: "Your mentor reviewed your work",
    },
}

type ReviewKind = keyof typeof messages.uk.subjects

export function formatTelegramReview(recipient: ReviewRecipient, kind: ReviewKind, approved: boolean, feedback: string) {
    const locale = recipient.interfaceLocale === "ru" || recipient.interfaceLocale === "en" ? recipient.interfaceLocale : "uk"
    const copy = messages[locale]
    const title = (locale === "ru" ? recipient.titleRu : locale === "en" ? recipient.titleEn : null) || recipient.taskTitle
    const subject = title ? copy.subjects[kind] + " · " + title : copy.subjects[kind]
    return [
        `${copy.greeting}, ${recipient.userName || recipient.backupName || copy.student}! 👋`,
        `${copy.reviewed} (${subject}).`,
        `${copy.status}: ${approved ? "✅ " + copy.approved : "⚠️ " + copy.changes}`,
        `📝 ${copy.feedback}:\n${feedback}`,
        `${copy.open}\n${siteOrigin}/${locale}/cabinet?tab=submissions`,
    ].join("\n\n")
}

export async function sendTelegramReview(recipient: ReviewRecipient | undefined, kind: ReviewKind, approved: boolean, feedback: string) {
    const token = process.env.TELEGRAM_BOT_TOKEN
    if (!token || !recipient?.telegramChatId || recipient.notifyTelegram === false) return
    try {
        const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ chat_id: recipient.telegramChatId, text: formatTelegramReview(recipient, kind, approved, feedback) }),
            signal: AbortSignal.timeout(5_000),
        })
        if (!response.ok) console.error("Telegram review delivery failed:", response.status)
    } catch {
        console.error("Telegram review delivery request failed")
    }
}
