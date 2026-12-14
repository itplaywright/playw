import { auth } from "@/lib/auth"
import { db } from "@/db"
import { taskSubmissions, projectSubmissions, projectTasks, projectBoards, tasks, interviewSessions, questions } from "@/db/schema"
import { NextResponse } from "next/server"
import { eq, desc, sql, or, and, inArray } from "drizzle-orm"

export async function GET(request: Request) {
    const session = await auth()
    if (!session?.user?.id) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    try {
        const mode = new URL(request.url).searchParams.get("notifications")
        const notificationsOnly = mode === "1" || mode === "summary"
        const userId = session.user.id
        // 1. Course task submissions
        const courseSubmissions = await db.select({
            id: taskSubmissions.id as any,
            taskId: taskSubmissions.taskId as any,
            taskTitle: tasks.title,
            taskTitleRu: tasks.titleRu,
            taskTitleEn: tasks.titleEn,
            code: notificationsOnly ? sql<string>`''` : taskSubmissions.code,
            mentorFeedback: notificationsOnly ? sql<string>`''` : taskSubmissions.mentorFeedback,
            status: taskSubmissions.status,
            createdAt: taskSubmissions.createdAt,
            reviewedAt: taskSubmissions.reviewedAt,
            isProject: sql<boolean>`false`,
            source: sql<string>`'course'`,
        })
        .from(taskSubmissions)
        .innerJoin(tasks, eq(taskSubmissions.taskId, tasks.id))
        .where(and(eq(taskSubmissions.userId, userId),
            notificationsOnly ? inArray(taskSubmissions.status, ["reviewed", "rejected"]) : undefined))
        .orderBy(desc(taskSubmissions.createdAt))

        // 2. Project submissions (mapped in JS to prevent MySQL collation mismatch)
        const rawProjSubmissions = await db.select({
            id: projectSubmissions.id as any,
            taskId: projectSubmissions.taskId as any,
            boardId: projectSubmissions.boardId,
            boardTitle: projectBoards.title,
            taskTitle: projectTasks.title,
            taskTitleRu: projectTasks.titleRu,
            taskTitleEn: projectTasks.titleEn,
            boardTitleRu: projectBoards.titleRu,
            boardTitleEn: projectBoards.titleEn,
            githubUrl: notificationsOnly ? sql<string>`''` : projectSubmissions.githubUrl,
            notes: notificationsOnly ? sql<string>`''` : projectSubmissions.notes,
            code: notificationsOnly ? sql<string>`''` : projectSubmissions.code,
            mentorFeedback: notificationsOnly ? sql<string>`''` : projectSubmissions.mentorFeedback,
            status: projectSubmissions.status,
            createdAt: projectSubmissions.createdAt,
            reviewedAt: projectSubmissions.reviewedAt,
        })
        .from(projectSubmissions)
        .innerJoin(projectTasks, eq(projectSubmissions.taskId, projectTasks.id))
        .leftJoin(projectBoards, eq(projectSubmissions.boardId, projectBoards.id))
        .where(and(eq(projectSubmissions.userId, userId),
            notificationsOnly ? inArray(projectSubmissions.status, ["reviewed", "rejected"]) : undefined))
        .orderBy(desc(projectSubmissions.createdAt))

        const projSubmissions = rawProjSubmissions.map(p => {
            const parts: string[] = []
            if (p.githubUrl) parts.push(`// 🔗 GitHub / Pull Request: ${p.githubUrl}\n\n`)
            if (p.notes) parts.push(`// 📝 Нотатки:\n// ${p.notes}\n\n`)
            if (!notificationsOnly) parts.push(p.code || '// Рішення через посилання на GitHub')

            return {
                id: p.id,
                taskId: p.taskId,
                boardId: p.boardId,
                taskTitle: `🏢 [${p.boardTitle || 'Проєкт'}] ${p.taskTitle}`,
                taskTitleRu: `🏢 [${p.boardTitleRu || p.boardTitle || 'Проект'}] ${p.taskTitleRu || p.taskTitle}`,
                taskTitleEn: `🏢 [${p.boardTitleEn || p.boardTitle || 'Project'}] ${p.taskTitleEn || p.taskTitle}`,
                code: parts.join(''),
                mentorFeedback: p.mentorFeedback,
                status: p.status,
                createdAt: p.createdAt,
                reviewedAt: p.reviewedAt,
                isProject: true,
                source: "project",
            }
        })

        // 3. Interview & Live Coding submissions sent to mentor
        const interviewRecords = await db.select({
            id: interviewSessions.id,
            roleLevel: interviewSessions.roleLevel,
            totalScore: interviewSessions.totalScore,
            status: interviewSessions.status,
            feedback: notificationsOnly ? sql<string>`CAST(JSON_OBJECT(
                'type', NULLIF(JSON_UNQUOTE(JSON_EXTRACT(${interviewSessions.feedback}, '$.type')), 'null'),
                'challengeTitle', NULLIF(JSON_UNQUOTE(JSON_EXTRACT(${interviewSessions.feedback}, '$.challengeTitle')), 'null'),
                'mentorStatus', NULLIF(JSON_UNQUOTE(JSON_EXTRACT(${interviewSessions.feedback}, '$.mentorStatus')), 'null'),
                'reviewedAt', NULLIF(JSON_UNQUOTE(JSON_EXTRACT(${interviewSessions.feedback}, '$.reviewedAt')), 'null')
            ) AS CHAR)` : interviewSessions.feedback,
            createdAt: interviewSessions.createdAt,
            updatedAt: interviewSessions.updatedAt,
        })
        .from(interviewSessions)
        .where(
            and(
                eq(interviewSessions.userId, userId),
                or(
                    eq(interviewSessions.status, "pending_review"),
                    eq(interviewSessions.status, "reviewed"),
                    eq(interviewSessions.status, "rejected")
                )
            )
        )
        .orderBy(desc(interviewSessions.createdAt))

        const interviewSubmissions = interviewRecords.map(rec => {
            const fb = typeof rec.feedback === "string" ? JSON.parse(rec.feedback) : (rec.feedback || {})
            const isCoding = fb.type === "coding_challenge"

            let formattedCode = ""
            let taskTitle = ""

            if (isCoding) {
                taskTitle = `💻 [Лайв-кодинг] ${fb.challengeTitle || rec.roleLevel.toUpperCase()}`
                if (!notificationsOnly) formattedCode = `// 🎯 Завдання: ${fb.challengeTitle || 'Playwright Challenge'}\n` +
                    `// 📊 Попередня оцінка Lead QA: ${rec.totalScore}/100\n` +
                    (fb.candidateNotes ? `// 💬 Ваш коментар ментору: ${fb.candidateNotes}\n\n` : `\n`) +
                    `${fb.code || '// Код'}`
            } else {
                taskTitle = `🎙️ [Співбесіда] ${rec.roleLevel.toUpperCase()} QA Automation`
                const strengthsList = Array.isArray(fb.strengths) && fb.strengths.length > 0
                    ? fb.strengths.map((s: string) => `// • ${s}`).join('\n')
                    : '// • Базові принципи'

                if (!notificationsOnly) formattedCode = `// 🎙️ Результат технічної співбесіди (${rec.roleLevel.toUpperCase()})\n` +
                    `// 📊 Загальний бал: ${rec.totalScore}/100\n` +
                    `// 🏆 Рівень готовності: ${fb.readinessLevel || 'Оцінено'}\n` +
                    (fb.candidateNotes ? `// 💬 Ваш коментар ментору: ${fb.candidateNotes}\n\n` : `\n`) +
                    `// 🌟 Сильні сторони:\n${strengthsList}\n\n` +
                    `// 📝 Підсумок:\n// ${fb.summaryUk || fb.summaryEn || 'Співбесіду завершено'}`
            }

            const currentStatus = (fb.mentorStatus as any) || (rec.status === "reviewed" ? "reviewed" : rec.status === "rejected" ? "rejected" : "pending")

            return {
                id: rec.id as any,
                taskId: rec.id as any,
                taskTitle,
                taskTitleRu: isCoding ? taskTitle : `🎙️ [Собеседование] ${rec.roleLevel.toUpperCase()} QA Automation`,
                taskTitleEn: isCoding ? `💻 [Live coding] ${fb.challengeTitle || rec.roleLevel.toUpperCase()}`
                    : `🎙️ [Interview] ${rec.roleLevel.toUpperCase()} QA Automation`,
                code: formattedCode,
                mentorFeedback: fb.mentorFeedback || null,
                status: currentStatus as "pending" | "reviewed" | "rejected",
                createdAt: rec.createdAt,
                reviewedAt: fb.reviewedAt ? new Date(fb.reviewedAt) : null,
                isProject: false,
                source: "interview",
            }
        })

        const combined = [...courseSubmissions, ...projSubmissions, ...interviewSubmissions].sort((a, b) => {
            const timeA = new Date(a.createdAt || 0).getTime()
            const timeB = new Date(b.createdAt || 0).getTime()
            return timeB - timeA
        })

        if (notificationsOnly) {
            const reviews = combined.filter(s => s.status === "reviewed" || s.status === "rejected")
                .sort((a, b) => new Date(b.reviewedAt ?? b.createdAt ?? 0).getTime() - new Date(a.reviewedAt ?? a.createdAt ?? 0).getTime())
                .map(s => ({
                    id: s.id, source: s.source, taskTitle: s.taskTitle, status: s.status, reviewedAt: s.reviewedAt,
                    taskTitleRu: s.taskTitleRu, taskTitleEn: s.taskTitleEn,
                }))
            if (mode === "summary") {
                const answers = await db.select({ id: questions.id }).from(questions).where(and(
                    eq(questions.userId, userId), eq(questions.status, "answered"), eq(questions.isReadByUser, false),
                ))
                return NextResponse.json({ reviews, questionIds: answers.map(answer => answer.id) })
            }
            return NextResponse.json(reviews)
        }
        return NextResponse.json(combined)
    } catch (error) {
        console.error("Fetch user submissions error:", error)
        return NextResponse.json({ error: "Internal server error" }, { status: 500 })
    }
}
