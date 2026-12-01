import { auth } from "@/lib/auth"
import { db } from "@/db"
import { supportConversations } from "@/db/schema"
import { NextResponse } from "next/server"
import { eq, sql } from "drizzle-orm"

export async function GET() {
    const session = await auth()
    if ((session?.user as any)?.role !== "admin") {
        return NextResponse.json({ count: 0 })
    }

    try {
        const [row] = await db.select({
            count: sql<number>`count(*)`
        })
            .from(supportConversations)
            .where(eq(supportConversations.unreadByAdmin, true))

        return NextResponse.json({ count: Number(row?.count || 0) })
    } catch (error) {
        console.error("GET /api/admin/chat/unread-count error:", error)
        return NextResponse.json({ count: 0 })
    }
}
