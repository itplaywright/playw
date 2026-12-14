import { auth } from "@/lib/auth"
import { db } from "@/db"
import { supportConversations, supportMessages, users } from "@/db/schema"
import { NextResponse } from "next/server"
import { eq, asc } from "drizzle-orm"

export async function GET(
    _req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const session = await auth()
    if ((session?.user as any)?.role !== "admin") {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const { id } = await params
    const convId = parseInt(id)
    if (isNaN(convId)) {
        return NextResponse.json({ error: "Invalid ID" }, { status: 400 })
    }

    try {
        await db.update(supportConversations)
            .set({ unreadByAdmin: false })
            .where(eq(supportConversations.id, convId))

        const messages = await db.select()
            .from(supportMessages)
            .where(eq(supportMessages.conversationId, convId))
            .orderBy(asc(supportMessages.createdAt))

        return NextResponse.json({ messages })
    } catch (error) {
        console.error("GET /api/admin/chat/[id] error:", error)
        return NextResponse.json({ error: "Failed to load messages" }, { status: 500 })
    }
}

export async function POST(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const session = await auth()
    if ((session?.user as any)?.role !== "admin") {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const { id } = await params
    const convId = parseInt(id)
    if (isNaN(convId)) {
        return NextResponse.json({ error: "Invalid ID" }, { status: 400 })
    }

    try {
        const { content } = await req.json()
        if (!content || typeof content !== "string" || !content.trim()) {
            return NextResponse.json({ error: "Empty message" }, { status: 400 })
        }

        const trimmed = content.trim().slice(0, 4000)

        const [conv] = await db.select()
            .from(supportConversations)
            .where(eq(supportConversations.id, convId))
            .limit(1)

        if (!conv) {
            return NextResponse.json({ error: "Conversation not found" }, { status: 404 })
        }

        const savedMessage = await db.transaction(async (tx) => {
            await tx.update(supportConversations)
                .set({ unreadByUser: true, unreadByAdmin: false, lastMessageAt: new Date() })
                .where(eq(supportConversations.id, convId))
            const [insertRes] = await tx.insert(supportMessages).values({
                conversationId: convId,
                senderType: "admin",
                senderName: session?.user?.name || "Ментор / Підтримка",
                content: trimmed,
            })
            const [message] = await tx.select().from(supportMessages)
                .where(eq(supportMessages.id, insertRes.insertId))
            return message
        })

        // If user has connected Telegram, notify them there too
        if (conv.userId && process.env.TELEGRAM_BOT_TOKEN) {
            const [u] = await db.select({ telegramChatId: users.telegramChatId })
                .from(users)
                .where(eq(users.id, conv.userId))
                .limit(1)

            if (u?.telegramChatId) {
                try {
                    await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                            chat_id: u.telegramChatId,
                            text: `💬 Відповідь підтримки на платформі:\n\n${trimmed}`
                        })
                    })
                } catch (tgErr) {
                    console.error("Failed to send TG reply to user:", tgErr)
                }
            }
        }

        return NextResponse.json({ message: savedMessage })
    } catch (error) {
        console.error("POST /api/admin/chat/[id] error:", error)
        return NextResponse.json({ error: "Failed to send reply" }, { status: 500 })
    }
}

export async function DELETE(
    _req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const session = await auth()
    if ((session?.user as any)?.role !== "admin") {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const { id } = await params
    const convId = parseInt(id)
    if (isNaN(convId)) {
        return NextResponse.json({ error: "Invalid ID" }, { status: 400 })
    }

    try {
        await db.delete(supportConversations).where(eq(supportConversations.id, convId))
        return NextResponse.json({ success: true })
    } catch (error) {
        console.error("DELETE /api/admin/chat/[id] error:", error)
        return NextResponse.json({ error: "Failed to delete conversation" }, { status: 500 })
    }
}
