import { auth } from "@/lib/auth"
import { db } from "@/db"
import { supportConversations, supportMessages } from "@/db/schema"
import { NextResponse } from "next/server"
import { eq, asc, desc } from "drizzle-orm"
import { getOrCreateSupportConversation } from "@/lib/support-conversation"

export async function GET(req: Request) {
    try {
        const session = await auth()
        const { searchParams } = new URL(req.url)
        const guestToken = searchParams.get("guestToken")
        const markRead = searchParams.get("markRead") === "1"

        if (!session?.user?.id && !guestToken) {
            return NextResponse.json({ conversation: null, messages: [] })
        }

        let conv
        if (session?.user?.id) {
            const rows = await db.select()
                .from(supportConversations)
                .where(eq(supportConversations.userId, session.user.id))
                .orderBy(desc(supportConversations.lastMessageAt))
                .limit(1)
            conv = rows[0]
        }

        if (!conv && guestToken) {
            const rows = await db.select()
                .from(supportConversations)
                .where(eq(supportConversations.guestToken, guestToken))
                .orderBy(desc(supportConversations.lastMessageAt))
                .limit(1)
            conv = rows[0]

            // Claim guest conversation for logged-in user if they just signed in
            if (conv && session?.user?.id && !conv.userId) {
                await db.update(supportConversations)
                    .set({ userId: session.user.id })
                    .where(eq(supportConversations.id, conv.id))
                conv = { ...conv, userId: session.user.id }
            }
        }

        if (!conv) {
            return NextResponse.json({ conversation: null, messages: [] })
        }

        if (markRead && conv.unreadByUser) {
            await db.update(supportConversations)
                .set({ unreadByUser: false })
                .where(eq(supportConversations.id, conv.id))
            conv = { ...conv, unreadByUser: false }
        }

        const messages = await db.select()
            .from(supportMessages)
            .where(eq(supportMessages.conversationId, conv.id))
            .orderBy(asc(supportMessages.createdAt))

        return NextResponse.json({ conversation: conv, messages })
    } catch (error) {
        console.error("GET /api/chat error:", error)
        return NextResponse.json({ error: "Failed to load chat" }, { status: 500 })
    }
}

export async function POST(req: Request) {
    try {
        const session = await auth()
        const { content, guestToken, guestName, guestContact } = await req.json()

        if (!content || typeof content !== "string" || !content.trim()) {
            return NextResponse.json({ error: "Message cannot be empty" }, { status: 400 })
        }

        if (!session?.user?.id && !guestToken) {
            return NextResponse.json({ error: "Missing session or guest token" }, { status: 400 })
        }

        const trimmedContent = content.trim().slice(0, 4000)

        let conv
        if (session?.user?.id) {
            const rows = await db.select()
                .from(supportConversations)
                .where(eq(supportConversations.userId, session.user.id))
                .orderBy(desc(supportConversations.lastMessageAt))
                .limit(1)
            conv = rows[0]
        }

        if (!conv && guestToken) {
            const rows = await db.select()
                .from(supportConversations)
                .where(eq(supportConversations.guestToken, guestToken))
                .orderBy(desc(supportConversations.lastMessageAt))
                .limit(1)
            conv = rows[0]
        }

        const now = new Date()

        if (!conv && session?.user?.id) {
            conv = await getOrCreateSupportConversation(session.user.id, {
                guestToken: guestToken || null,
                guestName: guestName?.trim() || null,
                guestContact: guestContact?.trim() || null,
            })
            if (!conv) return NextResponse.json({ error: "User not found" }, { status: 404 })
        }

        if (!conv) {
            const [res] = await db.insert(supportConversations).values({
                guestToken: guestToken || null,
                guestName: guestName?.trim() || null,
                guestContact: guestContact?.trim() || null,
                status: "open",
                unreadByUser: false,
                unreadByAdmin: true,
                lastMessageAt: now,
            })
            const [created] = await db.select()
                .from(supportConversations)
                .where(eq(supportConversations.id, res.insertId))
            conv = created
        } else {
            await db.update(supportConversations)
                .set({
                    status: "open",
                    unreadByAdmin: true,
                    lastMessageAt: now,
                    ...(guestName?.trim() && !conv.guestName ? { guestName: guestName.trim() } : {}),
                    ...(guestContact?.trim() && !conv.guestContact ? { guestContact: guestContact.trim() } : {}),
                })
                .where(eq(supportConversations.id, conv.id))
        }

        const senderName = session?.user?.name || session?.user?.email || guestName?.trim() || "Гість"

        const [msgInsert] = await db.insert(supportMessages).values({
            conversationId: conv.id,
            senderType: "user",
            senderName,
            content: trimmedContent,
        })

        // Notify admin via Telegram if configured
        let telegramMessageId: number | null = null
        const botToken = process.env.TELEGRAM_BOT_TOKEN
        const adminChatId = process.env.TELEGRAM_ADMIN_CHAT_ID

        if (botToken && adminChatId) {
            try {
                const who = session?.user
                    ? `${session.user.name || "Студент"} (${session.user.email || session.user.id})`
                    : `${guestName?.trim() || "Гість"}${guestContact?.trim() ? ` | ${guestContact.trim()}` : ""}`

                const tgText =
                    `💬 Нове повідомлення у чаті #chat_${conv.id}\n` +
                    `👤 Від: ${who}\n\n` +
                    `${trimmedContent}\n\n` +
                    `Відповідайте (Reply) на це повідомлення прямо тут або в Адмін-панелі -> Чат.`

                const tgRes = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        chat_id: adminChatId,
                        text: tgText
                    })
                })

                if (tgRes.ok) {
                    const tgData = await tgRes.json()
                    if (tgData?.result?.message_id) {
                        telegramMessageId = tgData.result.message_id
                        await db.update(supportMessages)
                            .set({ telegramMessageId })
                            .where(eq(supportMessages.id, msgInsert.insertId))
                    }
                } else {
                    const errBody = await tgRes.text()
                    console.error("Telegram sendMessage failed:", tgRes.status, errBody)
                }
            } catch (tgErr) {
                console.error("Failed to notify admin on Telegram:", tgErr)
            }
        }

        const [savedMessage] = await db.select()
            .from(supportMessages)
            .where(eq(supportMessages.id, msgInsert.insertId))

        return NextResponse.json({ conversation: conv, message: savedMessage })
    } catch (error) {
        console.error("POST /api/chat error:", error)
        return NextResponse.json({ error: "Failed to send message" }, { status: 500 })
    }
}
