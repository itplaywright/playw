import { db } from "@/db"
import { results, taskSubmissions, users } from "@/db/schema"
import { getCourseLanguage } from "@/lib/course-language"
import { getCourseProgress } from "@/lib/course-progress"
import { dailyJoke, kyivHour } from "@/lib/daily-reminder"
import { learningReminderEmailConfigured, sendLearningReminderEmail } from "@/lib/email"
import { getUserPermissions } from "@/lib/permissions"
import { and, asc, eq, gt, isNull, lt, lte, or, sql } from "drizzle-orm"
import { NextResponse } from "next/server"

export const dynamic = "force-dynamic"
export const maxDuration = 60

const copy = {
    uk: {
        subject: "Продовжіть навчання в Playwright",
        resume: (title: string) => `Ваш наступний крок — «${title}». Відкрийте урок і продовжіть у своєму темпі.`,
        later: "Якщо застрягли, після невдалого запуску можна попросити допомоги в ментора в панелі Output.",
        demo: (title: string) => `Ви завершили демо. Наступний урок «${title}» доступний за платним тарифом.`,
        settings: "Налаштування нагадувань",
    },
    ru: {
        subject: "Продолжите обучение в Playwright",
        resume: (title: string) => `Ваш следующий шаг — «${title}». Откройте урок и продолжите в своём темпе.`,
        later: "Если возникли трудности, после неудачного запуска можно попросить помощи у ментора в панели Output.",
        demo: (title: string) => `Вы завершили демо. Следующий урок «${title}» доступен на платном тарифе.`,
        settings: "Настройки напоминаний",
    },
    en: {
        subject: "Continue learning Playwright",
        resume: (title: string) => `Your next step is “${title}”. Open the lesson and continue at your own pace.`,
        later: "If you're stuck, you can ask your mentor for help in Output after a failed run.",
        demo: (title: string) => `You finished the demo. The next lesson, “${title}”, is available on a paid plan.`,
        settings: "Reminder settings",
    },
}

const day = 86_400_000

export async function GET(request: Request) {
    const secret = process.env.CRON_SECRET
    if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const token = process.env.TELEGRAM_BOT_TOKEN
    const now = new Date()
    const hour = kyivHour(now)
    if (hour < 10 || hour >= 18) return NextResponse.json({ sent: 0, failed: 0 })
    const today = new Date(now)
    today.setUTCHours(0, 0, 0, 0)
    const oneDayAgo = new Date(now.getTime() - day)
    const threeDaysAgo = new Date(now.getTime() - 3 * day)
    const sevenDaysAgo = new Date(now.getTime() - 7 * day)
    const fourteenDaysAgo = new Date(now.getTime() - 14 * day)
    const origin = process.env.AUTH_URL || "https://itplatform-three.vercel.app"
    const activity = sql`greatest(
        coalesce(${users.lastSeenAt}, '1970-01-01'),
        coalesce(${users.createdAt}, '1970-01-01'),
        coalesce((select max(${results.createdAt}) from ${results} where ${results.userId} = ${users.id}), '1970-01-01'),
        coalesce((select max(${taskSubmissions.createdAt}) from ${taskSubmissions} where ${taskSubmissions.userId} = ${users.id}), '1970-01-01')
    )`
    const secondReminder = sql`${activity} <= ${sevenDaysAgo}`
    const reminderDue = or(
        isNull(users.learningReminderSentAt),
        lt(users.learningReminderSentAt, sql`date_add(${activity}, interval 3 day)`),
        and(secondReminder, lt(users.learningReminderSentAt, sql`date_add(${activity}, interval 7 day)`)),
    )
    const eligible = and(
        eq(users.role, "user"), eq(users.isBlocked, false), eq(users.onboardingCompleted, true),
        or(isNull(users.learningReminderSentAt), lt(users.learningReminderSentAt, today)),
        or(
            sql`${users.dailyReminderSince} is not null and ${activity} <= ${oneDayAgo}`,
            and(isNull(users.dailyReminderSince), gt(activity, fourteenDaysAgo), lte(activity, threeDaysAgo), reminderDue),
        ),
        or(
            token ? sql`${users.notifyLearningReminders} and ${users.telegramChatId} <> '' and coalesce(${users.notifyTelegram}, true)` : undefined,
            learningReminderEmailConfigured ? sql`${users.emailLearningReminders} and ${users.email} <> '' and coalesce(${users.notifyEmail}, true)` : undefined,
        ),
    )
    if (!token && !learningReminderEmailConfigured) return NextResponse.json({ sent: 0, failed: 0 })

    let cursor = ""
    let sent = 0
    let failed = 0
    while (Date.now() - now.getTime() < 40_000) {
        const candidates = await db.select({
            id: users.id, locale: users.interfaceLocale, language: users.programmingLanguage,
            daily: users.dailyReminderSince,
            email: users.email, telegram: users.telegramChatId,
            notifyEmail: users.notifyEmail, notifyTelegram: users.notifyTelegram,
            telegramReminders: users.notifyLearningReminders, emailReminders: users.emailLearningReminders,
            demoSentAt: users.demoCompletionReminderSentAt,
            later: sql<number>`${secondReminder}`,
        }).from(users).where(and(eligible, gt(users.id, cursor))).orderBy(asc(users.id)).limit(20)
        if (!candidates.length) break

        for (const user of candidates) {
            if (Date.now() - now.getTime() >= 40_000) break
            cursor = user.id
            try {
                const permissions = await getUserPermissions(user.id, "user")
                const progress = await getCourseProgress(user.id, getCourseLanguage(user.language), permissions)
                if (progress.pending) continue
                const demo = !user.demoSentAt && !user.daily ? progress.paidNext : undefined
                const lesson = demo || progress.next
                if (!lesson) continue
                const locale = user.locale === "ru" || user.locale === "en" ? user.locale : "uk"
                const messages = copy[locale]
                const title = (locale === "ru" ? lesson.titleRu : locale === "en" ? lesson.titleEn : null) || lesson.title
                const link = new URL(demo ? `/${locale}/pricing` : `/${locale}/tasks/${lesson.id}`, origin)
                const settingsLink = new URL(`/${locale}/cabinet?tab=overview`, origin)
                const intro = user.daily ? await dailyJoke(locale, title)
                    : demo ? messages.demo(title) : messages.resume(title)
                const message = [
                    intro,
                    !user.daily && !demo && Number(user.later) ? messages.later : "",
                    link.href,
                    `${messages.settings}: ${settingsLink.href}`,
                ].filter(Boolean).join("\n\n")

                // Claim before contacting a provider so overlapping cron calls cannot double-send.
                const [claim] = await db.update(users).set({
                    learningReminderSentAt: new Date(),
                    ...(demo ? { demoCompletionReminderSentAt: new Date() } : {}),
                }).where(and(eq(users.id, user.id), eligible,
                    user.daily ? eq(users.dailyReminderSince, user.daily) : isNull(users.dailyReminderSince),
                    demo ? isNull(users.demoCompletionReminderSentAt) : undefined))
                if (!claim.affectedRows) continue

                if (user.telegramReminders && token && user.telegram && user.notifyTelegram !== false) {
                    const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ chat_id: user.telegram, text: message }),
                        signal: AbortSignal.timeout(5000),
                    })
                    if (!response.ok) throw new Error("Telegram delivery failed")
                } else if (user.emailReminders && learningReminderEmailConfigured && user.email && user.notifyEmail !== false) {
                    await sendLearningReminderEmail(user.email, messages.subject, message)
                }
                sent++
            } catch {
                failed++
                console.error("Learning reminder could not be processed")
            }
        }
    }
    return NextResponse.json({ sent, failed })
}
