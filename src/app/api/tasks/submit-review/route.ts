import { siteOrigin } from "@/lib/site-url"
import { auth } from "@/lib/auth"
import { db } from "@/db"
import { taskSubmissions, tasks, tracks, users } from "@/db/schema"
import { NextResponse } from "next/server"
import { eq } from "drizzle-orm"
import { getCourseLanguage } from "@/lib/course-language"
import { canAccessLesson, getUserPermissions } from "@/lib/permissions"
import { getCSharpStarterVariants, getPythonStarterVariants, isUnchangedTaskStarter } from "@/lib/task-draft"
import { getHoverLesson, HOVER_LESSON_ID } from "@/lib/hover-lesson"
import { getTypeScriptStarterVariants } from "@/lib/typescript-starter"

export async function POST(req: Request) {
    const session = await auth()
    if (!session?.user?.id) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    try {
        const permissions = await getUserPermissions(session.user.id, (session.user as any).role)

        if (!permissions.hasMentorReview && !permissions.isDemo) {
            return NextResponse.json({
                error: "Ручна перевірка коду ментором доступна у тарифах Demo (для демо-рівнів), Base та Pro.",
                upgradeRequired: true
            }, { status: 403 })
        }

        const { code, taskId, locale } = await req.json()

        if (typeof code !== "string" || !taskId) {
            return NextResponse.json({ error: "Missing code or taskId" }, { status: 400 })
        }

        // Check if task exists and check track permissions using standard SQL join (compatible across all MySQL/MariaDB versions)
        const [task] = await db
            .select({
                id: tasks.id,
                title: tasks.title,
                numbering: tasks.numbering,
                order: tasks.order,
                trackId: tasks.trackId,
                isActive: tasks.isActive,
                initialCode: tasks.initialCode,
                initialCodeRu: tasks.initialCodeRu,
                initialCodeEn: tasks.initialCodeEn,
                track: {
                    id: tracks.id,
                    order: tracks.order,
                    isActive: tracks.isActive,
                    courseLanguage: tracks.courseLanguage,
                    title: tracks.title
                }
            })
            .from(tasks)
            .leftJoin(tracks, eq(tasks.trackId, tracks.id))
            .where(eq(tasks.id, Number(taskId)))
            .limit(1)

        const user = await db.query.users.findFirst({
            where: eq(users.id, session.user.id),
            columns: { programmingLanguage: true },
        })
        if (!task || (!permissions.isAdmin && (!task.isActive || (task.track && !task.track.isActive)
            || (task.track?.courseLanguage ?? "typescript") !== getCourseLanguage(user?.programmingLanguage)))) {
            return NextResponse.json({ error: "Task not found" }, { status: 404 })
        }

        if (!await canAccessLesson(permissions, task.track?.order ?? null, task.order, task.id)) {
            return NextResponse.json({
                error: "Access Denied: This task belongs to a level locked in your current plan.",
                upgradeRequired: true
            }, { status: 403 })
        }

        const starters = [task.initialCode, task.initialCodeRu, task.initialCodeEn]
        if (task.id === HOVER_LESSON_ID) {
            starters.push(...["uk", "ru", "en"].map(language => getHoverLesson(language).initialCode))
        }
        const language = task.track?.courseLanguage ?? "typescript"
        const starterVariants = language === "python" ? getPythonStarterVariants(starters)
            : language === "csharp" ? getCSharpStarterVariants(starters, task.numbering)
            : getTypeScriptStarterVariants(starters)
        if (isUnchangedTaskStarter(code, starterVariants, language)) {
            const error = locale === "ru" ? "Выполните задание перед отправкой. Стартовый код не изменён."
                : locale === "en" ? "Complete the exercise before submitting. The starter code is unchanged."
                : "Виконайте завдання перед відправленням. Стартовий код не змінено."
            return NextResponse.json({ error }, { status: 422 })
        }

        // Create submission
        const [result] = await db.insert(taskSubmissions).values({
            userId: session.user.id,
            taskId: Number(taskId),
            code: code,
            status: "pending",
        })

        const submissionId = (result as any)?.insertId || Date.now()

        // Optional: Notify mentor via Telegram if configured
        const botToken = process.env.TELEGRAM_BOT_TOKEN
        const chatId = process.env.TELEGRAM_ADMIN_CHAT_ID

        if (botToken && chatId) {
            const message = `🚀 *Нове рішення на перевірку!*\n\n` +
                `👤 Студент: ${session.user.name || session.user.email}\n` +
                `📚 Завдання: ${task.title}\n` +
                `🔗 [Відкрити адмінку](${siteOrigin}/admin/submissions)`

            try {
                await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        chat_id: chatId,
                        text: message,
                        parse_mode: "Markdown"
                    })
                })
            } catch (tgError) {
                console.error("Failed to send Telegram notification:", tgError)
            }
        }

        return NextResponse.json({ success: true, submissionId })
    } catch (error: any) {
        console.error("Submission error:", error)
        return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 })
    }
}
