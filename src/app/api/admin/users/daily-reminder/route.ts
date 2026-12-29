import { and, eq } from "drizzle-orm"
import { auth } from "@/lib/auth"
import { db } from "@/db"
import { users } from "@/db/schema"

export async function PATCH(request: Request) {
    const session = await auth()
    if (session?.user?.role !== "admin") return Response.json({}, { status: 403 })
    const body = await request.json().catch(() => null)
    if (typeof body?.id !== "string" || typeof body.enabled !== "boolean") {
        return Response.json({}, { status: 400 })
    }
    const dailyReminderSince = body.enabled ? new Date() : null
    const [result] = await db.update(users).set({ dailyReminderSince }).where(and(
        eq(users.id, body.id), eq(users.role, "user"),
        body.enabled ? eq(users.isBlocked, false) : undefined,
    ))
    if (!result.affectedRows) return Response.json({}, { status: 404 })
    return Response.json({ dailyReminderSince })
}
