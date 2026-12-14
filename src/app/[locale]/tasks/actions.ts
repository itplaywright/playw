"use server"

import { and, eq, isNull } from "drizzle-orm"
import { db } from "@/db"
import { tasks, tracks, users } from "@/db/schema"
import { auth } from "@/lib/auth"
import { checkHasAccess } from "@/lib/access"
import { getCourseLanguage } from "@/lib/course-language"
import { getUserPermissions } from "@/lib/permissions"
import { hasLocale } from "next-intl"
import { routing } from "@/i18n/routing"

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

    const [task] = await db.select({ level: tracks.order, courseLanguage: tracks.courseLanguage })
        .from(tasks)
        .innerJoin(tracks, eq(tracks.id, tasks.trackId))
        .where(and(eq(tasks.id, taskId), eq(tasks.isActive, true), eq(tracks.isActive, true)))
        .limit(1)

    if (!task || task.courseLanguage !== getCourseLanguage(user.programmingLanguage)) return false

    const [hasAccess, permissions] = await Promise.all([
        checkHasAccess(userId, user.role ?? "user", user.createdAt),
        getUserPermissions(userId, user.role),
    ])
    if (!hasAccess || !permissions.canAccessTrack(task.level)) return false

    await db.update(users)
        .set({ learningStartedAt: new Date(), interfaceLocale: locale })
        .where(and(eq(users.id, userId), isNull(users.learningStartedAt)))
    return true
}
