import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { db } from "@/db"
import { results, tasks, tracks, questions, taskSubmissions, users } from "@/db/schema"
import { getCourseLanguage } from "@/lib/course-language"
import { eq, and, count, inArray } from "drizzle-orm"

export async function GET() {
    const session = await auth()
    if (!session?.user?.id) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }
    const userId = session.user.id

    try {
        const user = await db.query.users.findFirst({
            where: eq(users.id, userId),
            columns: { programmingLanguage: true },
        })
        const allTracks = await db
            .select({ id: tracks.id, title: tracks.title, order: tracks.order })
            .from(tracks)
            .where(and(eq(tracks.isActive, true), eq(tracks.courseLanguage, getCourseLanguage(user?.programmingLanguage))))
            .orderBy(tracks.order)
        const courseTasks = allTracks.length ? await db.select({ id: tasks.id, trackId: tasks.trackId })
            .from(tasks)
            .where(and(eq(tasks.isActive, true), inArray(tasks.trackId, allTracks.map(track => track.id)))) : []
        const courseTaskIds = courseTasks.map(task => task.id)

        // User's approved tasks (reviewed submissions + passed quiz tasks)
        const reviewedSubmissions = await db
            .select({ taskId: taskSubmissions.taskId })
            .from(taskSubmissions)
            .where(and(eq(taskSubmissions.userId, userId), eq(taskSubmissions.status, "reviewed")));

        const passedQuizResults = await db
            .select({ taskId: results.taskId })
            .from(results)
            .innerJoin(tasks, eq(results.taskId, tasks.id))
            .where(and(eq(results.userId, userId), eq(results.status, "passed"), eq(tasks.type, "quiz")));

        const approvedTaskIds = new Set([
            ...reviewedSubmissions.map(s => s.taskId).filter(Boolean),
            ...passedQuizResults.map(r => r.taskId).filter(Boolean)
        ]);

        // Total user attempts (passed + failed)
        const [attemptsRow] = courseTaskIds.length ? await db
            .select({ count: count() })
            .from(results)
            .where(and(eq(results.userId, userId), inArray(results.taskId, courseTaskIds))) : []

        // Total user passed attempts
        const [passedAttemptsRow] = courseTaskIds.length ? await db
            .select({ count: count() })
            .from(results)
            .where(and(eq(results.userId, userId), eq(results.status, "passed"), inArray(results.taskId, courseTaskIds))) : []

        // Pending questions
        const [pendingRow] = await db
            .select({ count: count() })
            .from(questions)
            .where(and(eq(questions.userId, userId), eq(questions.status, "pending")))

        const totalAttempts = attemptsRow?.count ?? 0
        const passedAttempts = passedAttemptsRow?.count ?? 0
        const completedTasks = courseTasks.filter(task => approvedTaskIds.has(task.id)).length
        const totalTasks = courseTasks.length
        const pendingQuestions = pendingRow?.count ?? 0

        const successRate = totalAttempts > 0
            ? Math.round((passedAttempts / totalAttempts) * 100)
            : 0

        const trackProgress = allTracks.map(track => {
            const trackTasksList = courseTasks.filter(task => task.trackId === track.id)
            return {
                ...track,
                total: trackTasksList.length,
                done: trackTasksList.filter(task => approvedTaskIds.has(task.id)).length,
            }
        })

        return NextResponse.json({
            totalTasks,
            completedTasks,
            totalAttempts,
            successRate,
            pendingQuestions,
            trackProgress,
        })
    } catch (error: any) {
        console.error("Stats error:", error.message)
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
    }
}
