import { auth } from "@/lib/auth"
import { db } from "@/db"
import { supportConversations, supportMessages, users } from "@/db/schema"
import { NextResponse } from "next/server"
import { eq, desc } from "drizzle-orm"

export async function GET() {
    const session = await auth()
    if ((session?.user as any)?.role !== "admin") {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    try {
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
            .orderBy(desc(supportConversations.lastMessageAt))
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
