import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import CabinetClient from "@/components/cabinet/CabinetClient"
import NotificationSettingsCard from "@/components/cabinet/NotificationSettingsCard"
import { Suspense } from "react"
import { getCourseLanguage } from "@/lib/course-language"
import { checkAndExpireSubscription } from "@/lib/subscription"
import { db } from "@/db"
import { users } from "@/db/schema"
import { eq } from "drizzle-orm"
import { getCourseProgress } from "@/lib/course-progress"
import { getUserPermissions } from "@/lib/permissions"
import { getLocale } from "next-intl/server"

export const dynamic = "force-dynamic"

export default async function UserCabinetPage() {
    const session = await auth()

    if (!session?.user?.id) {
        redirect("/login?callbackUrl=/cabinet")
    }

    await checkAndExpireSubscription(session.user.id)

    const prefs = await db.query.users.findFirst({
        where: eq(users.id, session.user.id),
        columns: {
            programmingLanguage: true,
            notifyEmail: true,
            notifyTelegram: true,
            notifyLearningReminders: true,
            emailLearningReminders: true,
            dailyReminderSince: true,
            telegramChatId: true,
        },
    })

    const userId = session.user.id
    const course = getCourseLanguage(prefs?.programmingLanguage)
    const [locale, permissions] = await Promise.all([
        getLocale(),
        getUserPermissions(userId, (session.user as { role?: string }).role),
    ])
    const { next } = await getCourseProgress(userId, course, permissions)
    const nextLesson = next ? {
        id: next.id,
        title: (locale === "ru" ? next.titleRu : locale === "en" ? next.titleEn : next.title) || next.title,
    } : null

    return (
        <Suspense fallback={
            <div className="flex items-center justify-center min-h-screen bg-background">
                <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
            </div>
        }>
            <CabinetClient
                user={session.user}
                courseLanguage={course}
                nextLesson={nextLesson}
                notificationSlot={
                    <NotificationSettingsCard
                        initialEmail={prefs?.notifyEmail ?? true}
                        initialTelegram={prefs?.notifyTelegram ?? true}
                        initialLearningReminders={prefs?.notifyLearningReminders ?? false}
                        initialEmailReminders={prefs?.emailLearningReminders ?? true}
                        daily={Boolean(prefs?.dailyReminderSince)}
                        hasTelegram={Boolean(prefs?.telegramChatId)}
                        userId={session.user.id}
                    />
                }
            />
        </Suspense>
    )
}
