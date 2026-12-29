import { db } from "@/db"
import { results, tasks, taskSubmissions, tracks } from "@/db/schema"
import { and, asc, desc, eq, min } from "drizzle-orm"
import { getCourseLanguage } from "@/lib/course-language"
import { isPaidLevelOneLesson } from "@/lib/demo-lessons"
import { getNextCourseLesson } from "@/lib/next-course-lesson"
import type { UserPermissions } from "@/lib/permissions"

export async function getCourseProgress(userId: string, course: ReturnType<typeof getCourseLanguage>, permissions: UserPermissions) {
    const [lessons, submissions, attempts] = await Promise.all([
        db.select({
            id: tasks.id, title: tasks.title, titleRu: tasks.titleRu, titleEn: tasks.titleEn,
            type: tasks.type, level: tracks.order, order: tasks.order,
        }).from(tasks).innerJoin(tracks, eq(tasks.trackId, tracks.id))
            .where(and(eq(tracks.courseLanguage, course), eq(tracks.isActive, true), eq(tasks.isActive, true)))
            .orderBy(asc(tracks.order), asc(tracks.id), asc(tasks.order), asc(tasks.id)),
        db.select({ taskId: taskSubmissions.taskId, status: taskSubmissions.status, reviewedAt: taskSubmissions.reviewedAt }).from(taskSubmissions)
            .where(eq(taskSubmissions.userId, userId))
            .orderBy(desc(taskSubmissions.createdAt), desc(taskSubmissions.id)),
        db.select({ taskId: results.taskId, status: results.status, firstAt: min(results.createdAt) })
            .from(results).where(eq(results.userId, userId)).groupBy(results.taskId, results.status),
    ])

    const reviews = new Map(submissions.slice().reverse().map(({ taskId, status }) => [taskId, status]))
    const attempted = new Set(attempts.map(({ taskId }) => taskId))
    const passed = new Set(attempts.filter(({ status }) => status === "passed").map(({ taskId }) => taskId))
    const available = lessons.filter(lesson => permissions.canAccessTrack(lesson.level) && (
        !permissions.isDemo || !isPaidLevelOneLesson(lesson.level, lesson.order) || attempted.has(lesson.id) || reviews.has(lesson.id)
    ))
    const status = (lesson: typeof lessons[number]) => {
        const review = reviews.get(lesson.id)
        if (review === "reviewed" || (lesson.type === "quiz" && passed.has(lesson.id))) return "completed" as const
        if (review === "pending" || review === "rejected") return review
        return attempted.has(lesson.id) ? "in_progress" as const : "not_started" as const
    }
    const next = getNextCourseLesson(available, status)
    const pending = available.some(lesson => status(lesson) === "pending")
    const demoCompleted = permissions.isDemo && available.length > 0 &&
        available.every(lesson => status(lesson) === "completed")
    const paidNext = demoCompleted
        ? lessons.find(lesson => isPaidLevelOneLesson(lesson.level, lesson.order) && !available.includes(lesson))
            ?? lessons.find(lesson => !permissions.canAccessTrack(lesson.level))
        : undefined
    const quizIds = new Set(lessons.filter(row => row.type === "quiz").map(row => row.id))
    const completed = [
        ...attempts.filter(row => row.status === "passed" && row.taskId !== null && quizIds.has(row.taskId))
            .map(row => ({ id: row.taskId, at: row.firstAt })),
        ...submissions.filter(row => row.status === "reviewed").map(row => ({ id: row.taskId, at: row.reviewedAt })),
    ].filter(row => row.at && row.id !== null).sort((a, b) => new Date(a.at!).getTime() - new Date(b.at!).getTime())
    const first = completed[0]
    const demoIds = new Set(available.map(lesson => lesson.id))
    const demoAt = demoCompleted ? completed.filter(row => row.id && demoIds.has(row.id)).at(-1)?.at : null
    return { next, pending, paidNext, first, demoAt }
}
