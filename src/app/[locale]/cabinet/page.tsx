import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import CabinetClient from "@/components/cabinet/CabinetClient"
import NotificationSettingsCard from "@/components/cabinet/NotificationSettingsCard"
import { Suspense } from "react"
import { getCourseLanguage } from "@/lib/course-language"
import { checkAndExpireSubscription } from "@/lib/subscription"
import { db } from "@/db"
import { results, tasks, taskSubmissions, tracks, users } from "@/db/schema"
import { and, asc, desc, eq } from "drizzle-orm"
import { getNextCourseLesson } from "@/lib/next-course-lesson"
import { isPaidLevelOneLesson } from "@/lib/demo-lessons"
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
            telegramChatId: true,
        },
    })

    const userId = session.user.id
    const course = getCourseLanguage(prefs?.programmingLanguage)
    const [locale, permissions, lessons, submissions, attempts] = await Promise.all([
        getLocale(),
        getUserPermissions(userId, (session.user as { role?: string }).role),
        db.select({
            id: tasks.id, title: tasks.title, titleRu: tasks.titleRu, titleEn: tasks.titleEn,
            type: tasks.type, level: tracks.order, order: tasks.order,
        }).from(tasks).innerJoin(tracks, eq(tasks.trackId, tracks.id))
            .where(and(eq(tracks.courseLanguage, course), eq(tracks.isActive, true), eq(tasks.isActive, true)))
            .orderBy(asc(tracks.order), asc(tracks.id), asc(tasks.order), asc(tasks.id)),
        db.select({ taskId: taskSubmissions.taskId, status: taskSubmissions.status }).from(taskSubmissions)
            .where(eq(taskSubmissions.userId, userId))
            .orderBy(desc(taskSubmissions.createdAt), desc(taskSubmissions.id)),
        db.selectDistinct({ taskId: results.taskId, status: results.status }).from(results).where(eq(results.userId, userId)),
    ])

    const reviews = new Map(submissions.slice().reverse().map(({ taskId, status }) => [taskId, status]))
    const attempted = new Set(attempts.map(({ taskId }) => taskId))
    const passed = new Set(attempts.filter(({ status }) => status === "passed").map(({ taskId }) => taskId))
    const available = lessons.filter(lesson => permissions.canAccessTrack(lesson.level) && (
        !permissions.isDemo || !isPaidLevelOneLesson(lesson.level, lesson.order) || attempted.has(lesson.id) || reviews.has(lesson.id)
    ))
    const next = getNextCourseLesson(available, lesson => {
        const review = reviews.get(lesson.id)
        if (review === "reviewed" || (lesson.type === "quiz" && passed.has(lesson.id))) return "completed"
        if (review === "pending" || review === "rejected") return review
        return attempted.has(lesson.id) ? "in_progress" : "not_started"
    })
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
                        hasTelegram={Boolean(prefs?.telegramChatId)}
                        userId={session.user.id}
                    />
                }
            />
        </Suspense>
    )
}
