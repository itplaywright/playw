import { auth } from "@/lib/auth"
import { db } from "@/db"
import { supportConversations, supportMessages, users } from "@/db/schema"
import { NextResponse } from "next/server"
import { eq, desc, sql } from "drizzle-orm"
import { getOrCreateSupportConversation } from "@/lib/support-conversation"

export async function GET(req: Request) {
    const session = await auth()
    if ((session?.user as any)?.role !== "admin") {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    try {
        const requestedId = Number(new URL(req.url).searchParams.get("conversationId"))
        const selectedId = Number.isSafeInteger(requestedId) && requestedId > 0 ? requestedId : 0
        const convs = await db.select({
            id: supportConversations.id,
            userId: supportConversations.userId,
            guestToken: supportConversations.guestToken,
            guestName: supportConversations.guestName,
            guestContact: supportConversations.guestContact,
            status: supportConversations.status,
            unreadByUser: supportConversations.unreadByUser,
            unreadByAdmin: supportConversations.unreadByAdmin,
            lastMessageAt: supportConversations.lastMessageAt,
            createdAt: supportConversations.createdAt,
            userName: users.name,
            userEmail: users.email,
            userImage: users.image,
        })
            .from(supportConversations)
            .leftJoin(users, eq(supportConversations.userId, users.id))
            .orderBy(desc(sql`case when ${supportConversations.id} = ${selectedId} then 1 else 0 end`), desc(supportConversations.lastMessageAt))
            .limit(100)

        const enriched = await Promise.all(
            convs.map(async (c) => {
                const lastMsgs = await db.select()
                    .from(supportMessages)
                    .where(eq(supportMessages.conversationId, c.id))
                    .orderBy(desc(supportMessages.createdAt))
                    .limit(1)
                return {
                    ...c,
                    lastMessage: lastMsgs[0]?.content || "",
                    lastSenderType: lastMsgs[0]?.senderType || "user",
                }
            })
        )

        return NextResponse.json(enriched)
    } catch (error) {
        console.error("GET /api/admin/chat error:", error)
        return NextResponse.json({ error: "Failed to fetch conversations" }, { status: 500 })
    }
}

export async function POST(req: Request) {
    const session = await auth()
    if (session?.user?.role !== "admin") {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }
    const body = await req.json().catch(() => null)
    if (typeof body?.userId !== "string" || !body.userId || body.userId.length > 255) {
        return NextResponse.json({ error: "Invalid user" }, { status: 400 })
    }
    try {
        const conversation = await getOrCreateSupportConversation(body.userId)
        if (!conversation) return NextResponse.json({ error: "User not found" }, { status: 404 })
        return NextResponse.json({ id: conversation.id })
    } catch (error) {
        console.error("POST /api/admin/chat error:", error)
        return NextResponse.json({ error: "Failed to open conversation" }, { status: 500 })
    }
}

export async function DELETE() {
    const session = await auth()
    if ((session?.user as any)?.role !== "admin") {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    try {
        await db.delete(supportConversations)
        return NextResponse.json({ success: true })
    } catch (error) {
        console.error("DELETE /api/admin/chat error:", error)
        return NextResponse.json({ error: "Failed to clear conversations" }, { status: 500 })
    }
}
