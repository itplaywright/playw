import { NextResponse } from "next/server"
import { gte } from "drizzle-orm"
import { auth } from "@/lib/auth"
import { db } from "@/db"
import { users } from "@/db/schema"

export async function GET() {
    const session = await auth()
    if (session?.user?.role !== "admin") {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const now = Date.now()
    const activity = await db.select({ id: users.id, lastSeenAt: users.lastSeenAt })
        .from(users)
        .where(gte(users.lastSeenAt, new Date(now - 5 * 60_000)))

    return NextResponse.json({ now, activity }, { headers: { "Cache-Control": "no-store" } })
}
