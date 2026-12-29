import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { db } from "@/db"
import { users } from "@/db/schema"
import { eq } from "drizzle-orm"

export async function GET() {
    const session = await auth()
    if (!session?.user?.id) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const user = await db.query.users.findFirst({
        where: eq(users.id, session.user.id),
        columns: {
            notifyEmail: true,
            notifyTelegram: true,
            notifyLearningReminders: true,
            telegramChatId: true,
        },
    })

    return NextResponse.json({
        notifyEmail: user?.notifyEmail ?? true,
        notifyTelegram: user?.notifyTelegram ?? true,
        notifyLearningReminders: user?.notifyLearningReminders ?? false,
        hasTelegram: Boolean(user?.telegramChatId),
    })
}

export async function PATCH(req: Request) {
    const session = await auth()
    if (!session?.user?.id) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await req.json()
    const updates: { notifyEmail?: boolean; notifyTelegram?: boolean; notifyLearningReminders?: boolean } = {}
    if (typeof body.notifyEmail === "boolean") updates.notifyEmail = body.notifyEmail
    if (typeof body.notifyTelegram === "boolean") updates.notifyTelegram = body.notifyTelegram
    if (typeof body.notifyLearningReminders === "boolean") updates.notifyLearningReminders = body.notifyLearningReminders

    await db.update(users).set(updates).where(eq(users.id, session.user.id))

    return NextResponse.json({ ok: true, ...updates })
}
