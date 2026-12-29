import { siteOrigin } from "@/lib/site-url"
import { db } from "@/db";
import { questions } from "@/db/schema";
import { auth } from "@/lib/auth";
import { eq, desc } from "drizzle-orm";
import { after, NextResponse } from "next/server";

export async function GET() {
    const session = await auth();
    if (!session?.user?.id) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userQuestions = await db.query.questions.findMany({
        where: eq(questions.userId, session.user.id),
        orderBy: [desc(questions.createdAt)],
    });

    return NextResponse.json(userQuestions);
}

export async function POST(req: Request) {
    const session = await auth();
    if (!session?.user?.id) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const { taskId, content, codeSnapshot } = await req.json();

        if (!taskId || !content) {
            return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
        }

        if (codeSnapshot != null && (
            typeof codeSnapshot !== "string" || Buffer.byteLength(codeSnapshot, "utf8") > 65535
        )) {
            return NextResponse.json({ error: "Invalid question code snapshot" }, { status: 400 });
        }

        const [__ir5] = await db.insert(questions).values({
            userId: session.user.id,
            taskId,
            content,
            codeSnapshot: codeSnapshot || null,
            status: "pending",
        })
        const newQuestion = (await db.select().from(questions).where(eq(questions.id, __ir5.insertId)))[0];

        const botToken = process.env.TELEGRAM_BOT_TOKEN;
        const adminChatId = process.env.TELEGRAM_ADMIN_CHAT_ID;
        if (newQuestion && botToken && adminChatId) {
            const student = (session.user.name || session.user.email || "Студент").slice(0, 200);
            const questionPreview = newQuestion.content.slice(0, 3000);
            after(async () => {
                try {
                    const response = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        signal: AbortSignal.timeout(5000),
                        body: JSON.stringify({
                            chat_id: adminChatId,
                            text: `💬 Нове запитання ментору #${newQuestion.id}\n` +
                                `Студент: ${student}\nЗавдання: #${newQuestion.taskId}\n\n` +
                                questionPreview + (newQuestion.content.length > 3000 ? "…" : ""),
                            reply_markup: {
                                inline_keyboard: [[{
                                    text: "Відкрити питання в адмінці",
                                    url: siteOrigin + "/uk/admin/questions",
                                }]],
                            },
                        }),
                    });
                    if (!response.ok) {
                        console.error("Telegram question notification rejected:", newQuestion.id, response.status);
                    }
                } catch {
                    console.error("Telegram question notification failed:", newQuestion.id);
                }
            });
        }

        return NextResponse.json(newQuestion);
    } catch (error) {
        console.error("Error creating question:", error);
        return NextResponse.json({ error: "Failed to submit question" }, { status: 500 });
    }
}
