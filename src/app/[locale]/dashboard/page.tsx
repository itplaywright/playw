import { getPageSession, getLearner } from "@/lib/page-session"
import { db } from "@/db"
import { type CourseLanguage, tasks, tracks, results, taskSubmissions } from "@/db/schema"
import { redirect } from "next/navigation"
import { and, asc, desc, eq, sql, inArray, isNull, or } from "drizzle-orm"
import DashboardClient from "@/components/dashboard/DashboardClient"
import { checkHasAccess } from "@/lib/access"
import { getCourseLanguage } from "@/lib/course-language"
import { isPaidLevelOneLesson } from "@/lib/demo-lessons"
import { getUserPermissions } from "@/lib/permissions"

import { getLocale } from "next-intl/server"

const COURSE_LANGUAGE_LABELS: Record<CourseLanguage, string> = {
    typescript: "TypeScript",
    python: "Python",
    csharp: "C#",
}

function getTaskBadges(task: { title: string; description: string; type: string }, courseLanguage: CourseLanguage) {
    const title = (task.title || '').toLowerCase()
    const desc = (task.description || '').toLowerCase()
    const text = `${title} ${desc}`
    const badges: { label: string; color: string }[] = []

    if (task.type === 'quiz') {
        badges.push({ label: 'Quiz', color: 'bg-purple-500/10 border-purple-500/20 text-purple-400' })
        return badges
    }

    badges.push({
        label: COURSE_LANGUAGE_LABELS[courseLanguage],
        color: 'bg-blue-500/10 border-blue-500/20 text-blue-400',
    })

    if (text.includes('locator') || text.includes('selector') || text.includes('getby') || text.includes('селектор') || text.includes('локатор')) {
        badges.push({ label: 'Locators', color: 'bg-purple-500/10 border-purple-500/20 text-purple-400' })
    }

    if (text.includes('expect') || text.includes('tohave') || text.includes('tobe') || text.includes('assert') || text.includes('перевірк')) {
        badges.push({ label: 'Assertions', color: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' })
    }

    if (text.includes('click') || text.includes('fill') || text.includes('press') || text.includes('дії') || text.includes('action')) {
        badges.push({ label: 'Actions', color: 'bg-cyan-500/10 border-cyan-500/20 text-cyan-400' })
    }

    if (/\b(?:api|endpoint|apirequestcontext|apirequest|http status|http request)\b|ендпо[иії]нт|эндпоинт|\/api\//i.test(text)) {
        badges.push({ label: 'API', color: 'bg-amber-500/10 border-amber-500/20 text-amber-400' })
    }

    if (text.includes('hook') || text.includes('beforeeach') || text.includes('aftereach') || text.includes('fixture')) {
        badges.push({ label: 'Hooks', color: 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400' })
    }

    return badges.slice(0, 2)
}

export default async function Dashboard() {
    const session = await getPageSession()

    if (!session?.user) {
        redirect("/")
    }

    if (!(session.user as any).onboardingCompleted) {
        redirect("/setup")
    }

    const [locale, learner] = await Promise.all([getLocale(), getLearner(session.user.id!)])

    // Check free trial / subscription access
    const hasAccess = await checkHasAccess(
        session.user.id!,
        (session.user as any).role,
        learner?.createdAt ?? null
    )
    if (!hasAccess) redirect("/pricing")

    const userId = session.user.id!
    const courseLanguage = getCourseLanguage(learner?.programmingLanguage)
    const courseTracks = db.select({ id: tracks.id }).from(tracks).where(eq(tracks.courseLanguage, courseLanguage))
    const trackedTask = inArray(tasks.trackId, courseTracks)
    const courseFilter = courseLanguage === "typescript" ? or(trackedTask, isNull(tasks.trackId)) : trackedTask
    const courseTasks = db.select({ id: tasks.id }).from(tasks).where(courseFilter)
    const courseResult = inArray(results.taskId, courseTasks)
    const [permissions, allTracks, allTasks, userResults, userSubmissions] = await Promise.all([
        getUserPermissions(userId, (session.user as any).role),
        db.select().from(tracks).where(eq(tracks.courseLanguage, courseLanguage)).orderBy(asc(tracks.order)),
        db.select({
            id: tasks.id, trackId: tasks.trackId,
            title: locale === "en" ? sql<string>`coalesce(nullif(${tasks.titleEn}, ''), ${tasks.title})`
                : locale === "ru" ? sql<string>`coalesce(nullif(${tasks.titleRu}, ''), ${tasks.title})` : tasks.title,
            description: locale === "en" ? sql<string>`coalesce(nullif(${tasks.descriptionEn}, ''), ${tasks.description})`
                : locale === "ru" ? sql<string>`coalesce(nullif(${tasks.descriptionRu}, ''), ${tasks.description})` : tasks.description,
            type: tasks.type, difficulty: tasks.difficulty, numbering: tasks.numbering, order: tasks.order, isActive: tasks.isActive,
        }).from(tasks).where(courseFilter).orderBy(asc(tasks.order), asc(tasks.id)),
        db.select({ taskId: results.taskId, status: results.status, createdAt: results.createdAt }).from(results)
            .where(and(eq(results.userId, userId), courseLanguage === "typescript" ? or(courseResult, isNull(results.taskId)) : courseResult)),
        db.select({
            taskId: taskSubmissions.taskId, status: taskSubmissions.status,
            createdAt: taskSubmissions.createdAt, code: taskSubmissions.code,
        }).from(taskSubmissions).where(and(eq(taskSubmissions.userId, userId), inArray(taskSubmissions.taskId, courseTasks)))
            .orderBy(desc(taskSubmissions.createdAt), desc(taskSubmissions.id)),
    ])

    const isAdmin = (session.user as any).role === "admin"

    const localizedTracks = allTracks.map(t => ({
        ...t,
        title: locale === 'en' ? (t.titleEn || t.title) : locale === 'ru' ? (t.titleRu || t.title) : t.title,
        description: locale === 'en' ? (t.descriptionEn || t.description) : locale === 'ru' ? (t.descriptionRu || t.description) : t.description,
    }))

    const localizedTasks = allTasks.map(({ description, ...task }) => ({
        ...task,
        badges: getTaskBadges({ ...task, description }, courseLanguage),
    }))

    const visibleTracks = isAdmin ? localizedTracks : localizedTracks.filter(t => t.isActive)
    const visibleTasks = isAdmin ? localizedTasks : localizedTasks.filter(t => t.isActive)

    // Pre-compute status map for all tasks
    // RULE: Without mentor review, code tasks are NOT counted as completed!
    const statusMap: Record<number, "completed" | "pending" | "rejected" | "in_progress" | "not_started"> = {}
    const latestSubmissions = new Map<number, (typeof userSubmissions)[number]>()
    for (const submission of userSubmissions) {
        if (!latestSubmissions.has(submission.taskId)) latestSubmissions.set(submission.taskId, submission)
    }
    const attempted = new Set(userResults.map(result => result.taskId))
    const passed = new Set(userResults.filter(result => result.status === "passed").map(result => result.taskId))
    for (const task of visibleTasks) {
        const latestSub = latestSubmissions.get(task.id)

        if (latestSub) {
            if (latestSub.status === 'reviewed') {
                statusMap[task.id] = "completed"
            } else if (latestSub.status === 'pending') {
                statusMap[task.id] = "pending"
            } else if (latestSub.status === 'rejected') {
                statusMap[task.id] = "rejected"
            }
        } else {
            if (task.type === 'quiz' && passed.has(task.id)) {
                statusMap[task.id] = "completed"
            } else if (attempted.has(task.id)) {
                statusMap[task.id] = "in_progress"
            } else {
                statusMap[task.id] = "not_started"
            }
        }
    }

    // Calculate real activity streak
    const activityDates = [
        ...userResults.map(r => r.createdAt),
        ...userSubmissions.map(s => s.createdAt)
    ].filter(Boolean) as Date[]

    const dateStrings = new Set(
        activityDates.map(d => {
            const date = new Date(d)
            return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
        })
    )

    let streakDays = 0
    if (dateStrings.size > 0) {
        const today = new Date()
        const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`

        const yesterday = new Date(today)
        yesterday.setDate(yesterday.getDate() - 1)
        const yesterdayStr = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(yesterday.getDate()).padStart(2, '0')}`

        let checkDate = dateStrings.has(todayStr) ? today : (dateStrings.has(yesterdayStr) ? yesterday : null)

        if (checkDate) {
            let cur = new Date(checkDate)
            while (true) {
                const curStr = `${cur.getFullYear()}-${String(cur.getMonth() + 1).padStart(2, '0')}-${String(cur.getDate()).padStart(2, '0')}`
                if (dateStrings.has(curStr)) {
                    streakDays++
                    cur.setDate(cur.getDate() - 1)
                } else {
                    break
                }
            }
        }
    }

    // Calculate real lines of code from submissions
    const taskCodeMap = new Map<number, string>()
    for (const sub of userSubmissions) {
        if (sub.taskId && sub.code && !taskCodeMap.has(sub.taskId)) {
            taskCodeMap.set(sub.taskId, sub.code)
        }
    }

    let totalLinesOfCode = 0
    for (const code of taskCodeMap.values()) {
        const lines = code.split('\n').filter(l => l.trim().length > 0).length
        totalLinesOfCode += lines
    }

    const pendingReviewCount = Object.values(statusMap).filter(s => s === "pending").length
    const rejectedCount = Object.values(statusMap).filter(s => s === "rejected").length

    // We prompt them if they haven't connected the bot
    const hasContacts = Boolean(learner?.telegramChatId)

    return (
        <DashboardClient
            courseLanguage={courseLanguage}
            userId={session.user.id!}
            botUsername={process.env.TELEGRAM_BOT_USERNAME || 'PlaywrightMentorBot'}
            tracks={visibleTracks as any}
            tasks={visibleTasks}
            statusMap={statusMap}
            paidLevelOneTaskIds={permissions.isDemo ? visibleTasks.filter(task =>
                isPaidLevelOneLesson(visibleTracks.find(track => track.id === task.trackId)?.order ?? null, task.order)
                && !attempted.has(task.id) && !latestSubmissions.has(task.id)
            ).map(task => task.id) : []}
            isAdmin={isAdmin}
            userName={session.user.name}
            userImage={session.user.image}
            firstName={learner?.firstName}
            hasContacts={hasContacts}
            role={{
                id: permissions.roleId ?? 1,
                name: permissions.roleName,
                maxTrackOrder: permissions.maxTrackOrder
            }}
            realStreak={streakDays}
            realLinesOfCode={totalLinesOfCode}
            pendingReviewCount={pendingReviewCount}
            rejectedCount={rejectedCount}
            hasPracticeAccess={permissions.hasPracticeAccess}
            hasInterviewAccess={permissions.hasInterviewAccess}
            isSubscriptionExpired={permissions.isSubscriptionExpired}
            subscriptionExpiresAt={permissions.subscriptionExpiresAt}
        />
    )
}
