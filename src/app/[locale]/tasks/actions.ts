"use server"

import { and, eq, isNull } from "drizzle-orm"
import { db } from "@/db"
import { results, taskQuestions, tasks, tracks, users } from "@/db/schema"
import { auth } from "@/lib/auth"
import { checkHasAccess } from "@/lib/access"
import { getCourseLanguage } from "@/lib/course-language"
import { canAccessLesson, getUserPermissions } from "@/lib/permissions"
import { hasLocale } from "next-intl"
import { routing } from "@/i18n/routing"
import { revalidatePath } from "next/cache"

export async function saveQuizCompletion(taskId: number, locale: string, answers: Record<number, string>) {
    if (!Number.isSafeInteger(taskId) || !hasLocale(routing.locales, locale) || !answers) return false
    const session = await auth()
    const userId = session?.user?.id
    if (!userId) return false
    const [lesson] = await db.select({
        type: tasks.type, options: tasks.options, answer: tasks.correctAnswer, active: tasks.isActive,
        course: tracks.courseLanguage, trackActive: tracks.isActive, level: tracks.order, order: tasks.order,
    }).from(tasks).leftJoin(tracks, eq(tasks.trackId, tracks.id)).where(eq(tasks.id, taskId)).limit(1)
    if (lesson?.type !== "quiz") return false
    const user = await db.query.users.findFirst({
        where: eq(users.id, userId),
        columns: { role: true, programmingLanguage: true, createdAt: true },
    })
    if (!user || !await checkHasAccess(userId, user.role ?? "user", user.createdAt)) return false
    const permissions = await getUserPermissions(userId, user.role)
    if (!permissions.isAdmin && (!lesson.active || lesson.trackActive === false ||
        (lesson.course ?? "typescript") !== getCourseLanguage(user.programmingLanguage))) return false
    if (!await canAccessLesson(permissions, lesson.level, lesson.order, taskId)) return false

    const questions = await db.select().from(taskQuestions).where(eq(taskQuestions.taskId, taskId))
    const expected = questions.length ? questions.map(q => ({
        id: q.id, answer: (locale === "ru" ? q.correctAnswerRu : locale === "en" ? q.correctAnswerEn : null) || q.correctAnswer,
    })) : lesson.options && lesson.answer ? [{ id: -1, answer: lesson.answer }] : []
    if (taskId === 1023) expected.push({ id: -taskId, answer: "await expect(page).toHaveTitle(/TodoMVC/)" })
    if (!expected.length || !expected.every(question => answers[question.id] === question.answer)) return false

    await db.transaction(async tx => {
        await tx.select({ id: users.id }).from(users).where(eq(users.id, userId)).for("update")
        const [existing] = await tx.select({ id: results.id }).from(results)
            .where(and(eq(results.userId, userId), eq(results.taskId, taskId), eq(results.status, "passed")))
            .limit(1)
        if (!existing) await tx.insert(results).values({ userId, taskId, status: "passed" })
    })
    revalidatePath(`/${locale}/dashboard`)
    revalidatePath(`/${locale}/cabinet`)
    return true
}

export async function markLearningStarted(taskId: number, locale: string): Promise<boolean> {
    const session = await auth()
    const userId = session?.user?.id
    if (!userId || !hasLocale(routing.locales, locale) || !Number.isSafeInteger(taskId) || taskId <= 0) return false
    if ("isImpersonating" in session.user && session.user.isImpersonating) return false

    const user = await db.query.users.findFirst({
        where: eq(users.id, userId),
        columns: { role: true, programmingLanguage: true, learningStartedAt: true, createdAt: true },
    })
    if (!user || user.role === "admin") return false
    if (user.learningStartedAt) return true

    const [task] = await db.select({ level: tracks.order, order: tasks.order, courseLanguage: tracks.courseLanguage })
        .from(tasks)
        .innerJoin(tracks, eq(tracks.id, tasks.trackId))
        .where(and(eq(tasks.id, taskId), eq(tasks.isActive, true), eq(tracks.isActive, true)))
        .limit(1)

    if (!task || task.courseLanguage !== getCourseLanguage(user.programmingLanguage)) return false

    const [hasAccess, permissions] = await Promise.all([
        checkHasAccess(userId, user.role ?? "user", user.createdAt),
        getUserPermissions(userId, user.role),
    ])
    if (!hasAccess || !await canAccessLesson(permissions, task.level, task.order, taskId)) return false

    await db.update(users)
        .set({ learningStartedAt: new Date(), interfaceLocale: locale })
        .where(and(eq(users.id, userId), isNull(users.learningStartedAt)))
    return true
}
