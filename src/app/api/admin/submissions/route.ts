import { auth } from "@/lib/auth"
import { db } from "@/db"
import { taskSubmissions, projectSubmissions, projectTasks, projectBoards, users, tasks, interviewSessions } from "@/db/schema"
import { NextResponse } from "next/server"
import { sendMentorFeedbackEmail } from "@/lib/email"
import { eq, desc, sql, or, inArray, and, isNull, isNotNull } from "drizzle-orm"

export async function GET(req: Request) {
    const session = await auth()
    if (!session?.user || (session.user as any).role !== "admin") {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    try {
        const archived = new URL(req.url).searchParams.get("archived") === "1"
        const archiveFilter = archived ? isNotNull : isNull
        // 1. Regular course task submissions
        const regularSubmissions = await db.select({
            id: taskSubmissions.id as any,
            code: taskSubmissions.code,
            status: taskSubmissions.status,
            mentorFeedback: taskSubmissions.mentorFeedback,
            createdAt: taskSubmissions.createdAt,
            userName: users.name,
            userFirstName: users.firstName,
            userLastName: users.lastName,
            userEmail: users.email,
            userId: users.id,
            userLastSeenAt: users.lastSeenAt,
            userIsBlocked: users.isBlocked,
            userRole: users.role,
            taskTitle: tasks.title,
            taskId: tasks.id as any,
            isProject: sql<boolean>`false`,
            isInterview: sql<boolean>`false`
        })
        .from(taskSubmissions)
        .innerJoin(users, eq(taskSubmissions.userId, users.id))
        .innerJoin(tasks, eq(taskSubmissions.taskId, tasks.id))
        .where(archiveFilter(taskSubmissions.adminArchivedAt))
        .orderBy(desc(taskSubmissions.createdAt))

        // 2. Project board task submissions (mapped in JS to avoid MySQL collation errors)
        const rawProjSubmissions = await db.select({
            id: projectSubmissions.id as any,
            githubUrl: projectSubmissions.githubUrl,
            notes: projectSubmissions.notes,
            code: projectSubmissions.code,
            status: projectSubmissions.status,
            mentorFeedback: projectSubmissions.mentorFeedback,
            createdAt: projectSubmissions.createdAt,
            userName: users.name,
            userFirstName: users.firstName,
            userLastName: users.lastName,
            userEmail: users.email,
            userId: users.id,
            userLastSeenAt: users.lastSeenAt,
            userIsBlocked: users.isBlocked,
            userRole: users.role,
            boardTitle: projectBoards.title,
            taskTitle: projectTasks.title,
            taskId: projectTasks.id as any,
        })
        .from(projectSubmissions)
        .innerJoin(users, eq(projectSubmissions.userId, users.id))
        .innerJoin(projectTasks, eq(projectSubmissions.taskId, projectTasks.id))
        .leftJoin(projectBoards, eq(projectSubmissions.boardId, projectBoards.id))
        .where(archiveFilter(projectSubmissions.adminArchivedAt))
        .orderBy(desc(projectSubmissions.createdAt))

        const projSubmissions = rawProjSubmissions.map(p => {
            const parts: string[] = []
            if (p.githubUrl) parts.push(`// 🔗 GitHub / Pull Request: ${p.githubUrl}\n\n`)
            if (p.notes) parts.push(`// 📝 Коментар студента:\n// ${p.notes}\n\n`)
            parts.push(p.code || '// Код не прикріплено (перевірте посилання на GitHub)')

            return {
                id: p.id,
                code: parts.join(''),
                status: p.status,
                mentorFeedback: p.mentorFeedback,
                createdAt: p.createdAt,
                userName: p.userName,
                userEmail: p.userEmail,
                userId: p.userId,
                userLastSeenAt: p.userLastSeenAt,
                userIsBlocked: p.userIsBlocked,
                userRole: p.userRole,
                taskTitle: `🏢 [${p.boardTitle || 'Проєкт'}] ${p.taskTitle}`,
                taskId: p.taskId,
                isProject: true,
                isInterview: false
            }
        })

        // 3. Interview & Live Coding submissions
        const interviewRecords = await db.select({
            id: interviewSessions.id,
            roleLevel: interviewSessions.roleLevel,
            totalScore: interviewSessions.totalScore,
            status: interviewSessions.status,
            feedback: interviewSessions.feedback,
            createdAt: interviewSessions.createdAt,
            userName: users.name,
            userFirstName: users.firstName,
            userLastName: users.lastName,
            userEmail: users.email,
            userId: users.id,
            userLastSeenAt: users.lastSeenAt,
            userIsBlocked: users.isBlocked,
            userRole: users.role,
        })
        .from(interviewSessions)
        .innerJoin(users, eq(interviewSessions.userId, users.id))
        .where(and(archiveFilter(interviewSessions.adminArchivedAt), or(
            eq(interviewSessions.status, "pending_review"),
            eq(interviewSessions.status, "reviewed"),
            eq(interviewSessions.status, "rejected")
        )))
        .orderBy(desc(interviewSessions.createdAt))

        const interviewSubmissions = interviewRecords.map(rec => {
            const fb = (rec.feedback || {}) as any
            const isCoding = fb.type === "coding_challenge"

            let formattedCode = ""
            let taskTitle = ""

            if (isCoding) {
                taskTitle = `💻 [Лайв-кодинг] ${fb.challengeTitle || rec.roleLevel.toUpperCase()}`
                formattedCode = `// 🎯 Завдання: ${fb.challengeTitle || 'Playwright Coding Challenge'}\n` +
                    `// 📊 Попередня оцінка Lead QA: ${rec.totalScore}/100\n` +
                    (fb.candidateNotes ? `// 💬 Коментар студента: ${fb.candidateNotes}\n\n` : `\n`) +
                    `${fb.code || '// Код не прикріплено'}`
            } else {
                taskTitle = `🎙️ [Співбесіда] ${rec.roleLevel.toUpperCase()} QA Automation`
                const strengthsList = Array.isArray(fb.strengths) && fb.strengths.length > 0
                    ? fb.strengths.map((s: string) => `// • ${s}`).join('\n')
                    : '// • Базові принципи автоматизації'
                const improvementsList = Array.isArray(fb.improvements) && fb.improvements.length > 0
                    ? fb.improvements.map((i: string) => `// • ${i}`).join('\n')
                    : '// • Поглиблення практичних навичок'

                formattedCode = `// 🎙️ Результат технічної співбесіди (${rec.roleLevel.toUpperCase()})\n` +
                    `// 📊 Загальний бал: ${rec.totalScore}/100\n` +
                    `// 🏆 Рівень готовності: ${fb.readinessLevel || 'Оцінено'}\n` +
                    (fb.candidateNotes ? `// 💬 Коментар студента: ${fb.candidateNotes}\n\n` : `\n`) +
                    `// 🌟 Сильні сторони кандидата:\n${strengthsList}\n\n` +
                    `// ⚠️ Зони для практики:\n${improvementsList}\n\n` +
                    `// 📝 Підсумок:\n// ${fb.summaryUk || fb.summaryEn || 'Співбесіду завершено'}`
            }

            const currentStatus = (fb.mentorStatus as any) || (rec.status === "reviewed" ? "reviewed" : rec.status === "rejected" ? "rejected" : "pending")

            return {
                id: rec.id as any,
                code: formattedCode,
                status: currentStatus as "pending" | "reviewed" | "rejected",
                mentorFeedback: fb.mentorFeedback || null,
                createdAt: rec.createdAt,
                userName: rec.userName,
                userEmail: rec.userEmail,
                userId: rec.userId,
                userLastSeenAt: rec.userLastSeenAt,
                userIsBlocked: rec.userIsBlocked,
                userRole: rec.userRole,
                taskTitle,
                taskId: rec.id as any,
                isProject: false,
                isInterview: true
            }
        })

        // Combine all 3 sources and sort by createdAt descending
        const combined = [...regularSubmissions, ...projSubmissions, ...interviewSubmissions].sort((a, b) => {
            const timeA = new Date(a.createdAt || 0).getTime()
            const timeB = new Date(b.createdAt || 0).getTime()
            return timeB - timeA
        })

        const normalized = combined.map((item: any) => ({
            ...item,
            userName: [item.userFirstName, item.userLastName].filter(Boolean).join(" ") || item.userName,
        }))

        return NextResponse.json(normalized)
    } catch (error) {
        console.error("Fetch submissions error:", error)
        return NextResponse.json({ error: "Internal server error" }, { status: 500 })
    }
}

export async function PATCH(req: Request) {
    const session = await auth()
    if (!session?.user || (session.user as any).role !== "admin") {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    try {
        const { submissionId, feedback, status, isProject, isInterview } = await req.json()

        if (!submissionId || !feedback) {
            return NextResponse.json({ error: "Missing submissionId or feedback" }, { status: 400 })
        }

        const finalStatus = status || "reviewed"

        // Handle Interview / Live Coding Submissions
        if (isInterview) {
            await db.update(interviewSessions)
                .set({
                    status: finalStatus,
                    feedback: sql`JSON_SET(
                        COALESCE(${interviewSessions.feedback}, '{}'),
                        '$.mentorFeedback', ${feedback},
                        '$.mentorStatus', ${finalStatus},
                        '$.reviewedAt', ${new Date().toISOString()}
                    )`
                })
                .where(eq(interviewSessions.id, String(submissionId)))

            // Fetch user info for Telegram Notification
            const sessionWithUser = await db.select({
                userEmail: users.email,
                userName: users.firstName,
                backupName: users.name,
                telegramChatId: users.telegramChatId,
                notifyEmail: users.notifyEmail,
                notifyTelegram: users.notifyTelegram,
                roleLevel: interviewSessions.roleLevel,
            })
            .from(interviewSessions)
            .innerJoin(users, eq(interviewSessions.userId, users.id))
            .where(eq(interviewSessions.id, String(submissionId)))
            .then(res => res[0])

            if ((sessionWithUser?.notifyTelegram ?? true) && sessionWithUser?.telegramChatId && process.env.TELEGRAM_BOT_TOKEN) {
                const name = sessionWithUser.userName || sessionWithUser.backupName || "Студент"
                const isPassed = finalStatus === "reviewed"
                const emoji = isPassed ? "✅" : "⚠️"
                const statusText = isPassed ? "Зараховано ментором" : "Потребує доопрацювання"

                const tgMessage = `Привіт, ${name}! 👋\n\n` +
                    `Вашу роботу зі співбесіди / лайв-кодингу перевірено ментором.\n\n` +
                    `Статус: ${emoji} *${statusText}*\n\n` +
                    `📝 Відгук ментора:\n_${feedback}_\n\n` +
                    `[Переглянути в кабінеті](https://itplatform-three.vercel.app/cabinet?tab=submissions)`

                fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        chat_id: sessionWithUser.telegramChatId,
                        text: tgMessage,
                        parse_mode: "Markdown"
                    })
                }).catch(e => console.error("Failed to send telegram feedback:", e))
            }

            if ((sessionWithUser?.notifyEmail ?? true) && sessionWithUser?.userEmail) {
                await sendMentorFeedbackEmail({
                    toEmail: sessionWithUser.userEmail,
                    userName: sessionWithUser.userName || sessionWithUser.backupName || "Студент",
                    taskTitle: "Співбесіда",
                    feedback: feedback || "",
                    status: status === "reviewed" ? "passed" : "failed",
                }).catch(() => {})
            }

            return NextResponse.json({ success: true })
        }

        if (isProject) {
            // Update project submission
            await db.update(projectSubmissions)
                .set({
                    mentorFeedback: feedback,
                    status: finalStatus,
                    reviewedAt: new Date()
                })
                .where(eq(projectSubmissions.id, Number(submissionId)))

            // Fetch details for notification
            const projWithUser = await db.select({
                userEmail: users.email,
                userName: users.firstName,
                backupName: users.name,
                taskTitle: projectTasks.title,
                telegramChatId: users.telegramChatId,
                notifyEmail: users.notifyEmail,
                notifyTelegram: users.notifyTelegram,
            })
            .from(projectSubmissions)
            .innerJoin(users, eq(projectSubmissions.userId, users.id))
            .innerJoin(projectTasks, eq(projectSubmissions.taskId, projectTasks.id))
            .where(eq(projectSubmissions.id, Number(submissionId)))
            .then(res => res[0])

            if (projWithUser) {
                const name = projWithUser.userName || projWithUser.backupName || "Студент"
                // Send Telegram Notification
                if (projWithUser.telegramChatId && process.env.TELEGRAM_BOT_TOKEN) {
                    const isPassed = finalStatus === "reviewed"
                    const emoji = isPassed ? "✅" : "⚠️"
                    const statusText = isPassed ? "Зараховано ментором" : "Потребує доопрацювання"
                    
                    const tgMessage = `Привіт, ${name}! 👋\n\n` +
                        `Ваше рішення по проєкту *"${projWithUser.taskTitle}"* перевірено ментором.\n\n` +
                        `Статус: ${emoji} *${statusText}*\n\n` +
                        `📝 Відгук ментора:\n_${feedback}_\n\n` +
                        `[Переглянути в кабінеті](https://itplatform-three.vercel.app/cabinet?tab=submissions)`

                    fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                            chat_id: projWithUser.telegramChatId,
                            text: tgMessage,
                            parse_mode: "Markdown"
                        })
                    }).catch(e => console.error("Failed to send telegram feedback:", e))
                }
            }

            if ((projWithUser?.notifyEmail ?? true) && projWithUser?.userEmail) {
                await sendMentorFeedbackEmail({
                    toEmail: projWithUser.userEmail,
                    userName: projWithUser.userName || projWithUser.backupName || "Студент",
                    taskTitle: projWithUser.taskTitle || "Проєктне завдання",
                    feedback: feedback || "",
                    status: status === "reviewed" ? "passed" : "failed",
                }).catch(() => {})
            }

            return NextResponse.json({ success: true })
        }

        // Regular task submission update
        await db.update(taskSubmissions)
            .set({ 
                mentorFeedback: feedback, 
                status: finalStatus,
                reviewedAt: new Date(),
                isSeen: false
            })
            .where(eq(taskSubmissions.id, Number(submissionId)))

        // Get details to send email and telegram
        const submissionWithUser = await db.select({
            userEmail: users.email,
            userName: users.firstName,
            backupName: users.name,
            taskTitle: tasks.title,
            telegramChatId: users.telegramChatId,
            notifyEmail: users.notifyEmail,
            notifyTelegram: users.notifyTelegram,
        })
        .from(taskSubmissions)
        .innerJoin(users, eq(taskSubmissions.userId, users.id))
        .innerJoin(tasks, eq(taskSubmissions.taskId, tasks.id))
        .where(eq(taskSubmissions.id, Number(submissionId)))
        .then(res => res[0])

        if (submissionWithUser) {
            const name = submissionWithUser.userName || submissionWithUser.backupName || "Студент"

            // 1. Send Telegram Notification
            if ((submissionWithUser.notifyTelegram ?? true) && submissionWithUser.telegramChatId && process.env.TELEGRAM_BOT_TOKEN) {
                const isPassed = finalStatus === "reviewed"
                const emoji = isPassed ? "✅" : "⚠️"
                const statusText = isPassed ? "Зараховано ментором" : "Потребує доопрацювання"
                
                const tgMessage = `Привіт, ${name}! 👋\n\n` +
                    `Ваше домашнє завдання *"${submissionWithUser.taskTitle}"* перевірено ментором.\n\n` +
                    `Статус: ${emoji} *${statusText}*\n\n` +
                    `📝 Відгук ментора:\n_${feedback}_\n\n` +
                    `[Переглянути в кабінеті](https://itplatform-three.vercel.app/cabinet?tab=submissions)`

                fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        chat_id: submissionWithUser.telegramChatId,
                        text: tgMessage,
                        parse_mode: "Markdown"
                    })
                }).catch(e => console.error("Failed to send telegram feedback:", e))
            }

            // 2. Send Email Notification
            if ((submissionWithUser.notifyEmail ?? true) && submissionWithUser.userEmail) {
                await sendMentorFeedbackEmail({
                    toEmail: submissionWithUser.userEmail,
                    userName: name,
                    taskTitle: submissionWithUser.taskTitle || "Завдання",
                    feedback: feedback || "",
                    status: finalStatus === "reviewed" ? "passed" : "failed",
                }).catch(e => console.error("Failed to send email feedback:", e))
            }
        }

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error("Update submission error:", error)
        return NextResponse.json({ error: "Internal server error" }, { status: 500 })
    }
}

export async function DELETE(req: Request) {
    return setArchiveState(req, true)
}

export async function POST(req: Request) {
    return setArchiveState(req, false)
}

async function setArchiveState(req: Request, archive: boolean) {
    const session = await auth()
    if (!session?.user || (session.user as any).role !== "admin") {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    try {
        const { items } = await req.json()
        if (!Array.isArray(items) || items.length === 0) {
            return NextResponse.json({ error: "Missing submissions" }, { status: 400 })
        }

        const taskIds: number[] = []
        const projectIds: number[] = []
        const interviewIds: string[] = []

        for (const item of items) {
            if (item.isProject) {
                const n = Number(item.id)
                if (!isNaN(n)) projectIds.push(n)
            } else if (item.isInterview) {
                if (item.id) interviewIds.push(String(item.id))
            } else {
                const n = Number(item.id)
                if (!isNaN(n)) taskIds.push(n)
            }
        }

        const adminArchivedAt = archive ? new Date() : null
        await db.transaction(async tx => {
            if (taskIds.length > 0) {
                await tx.update(taskSubmissions).set({ adminArchivedAt })
                    .where(inArray(taskSubmissions.id, taskIds))
            }
            if (projectIds.length > 0) {
                await tx.update(projectSubmissions).set({ adminArchivedAt })
                    .where(inArray(projectSubmissions.id, projectIds))
            }
            if (interviewIds.length > 0) {
                await tx.update(interviewSessions).set({ adminArchivedAt })
                    .where(inArray(interviewSessions.id, interviewIds))
            }
        })

        return NextResponse.json({
            success: true,
            updatedCount: taskIds.length + projectIds.length + interviewIds.length
        })
    } catch (error) {
        console.error("Archive submissions error:", error)
        return NextResponse.json({ error: "Internal server error" }, { status: 500 })
    }
}
