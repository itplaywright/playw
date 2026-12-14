import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { db } from "@/db"
import { users } from "@/db/schema"
import { eq } from "drizzle-orm"

export async function POST() {
    try {
        const session = await auth()
        if (!session?.user?.id) {
            return NextResponse.json({ ok: false }, { status: 401 })
        }
        if ("isImpersonating" in session.user && session.user.isImpersonating) {
            return NextResponse.json({ ok: true })
        }

        await db
            .update(users)
            .set({ lastSeenAt: new Date() })
            .where(eq(users.id, session.user.id))

        return NextResponse.json({ ok: true })
    } catch {
        return NextResponse.json({ ok: false }, { status: 500 })
    }
}
