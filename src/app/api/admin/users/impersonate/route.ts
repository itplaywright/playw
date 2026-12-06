import { rawAuth } from "@/lib/auth"
import { db } from "@/db"
import { users } from "@/db/schema"
import { eq } from "drizzle-orm"
import { NextResponse } from "next/server"

const COOKIE_NAME = "impersonate_user_id"

export async function POST(req: Request) {
    const session = await rawAuth()
    if (!session?.user || (session.user as any).role !== "admin") {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    try {
        const { userId } = await req.json()
        if (!userId) {
            return NextResponse.json({ error: "Missing userId" }, { status: 400 })
        }

        const targetUser = await db.query.users.findFirst({
            where: eq(users.id, String(userId)),
            columns: { id: true, name: true, email: true }
        })

        if (!targetUser) {
            return NextResponse.json({ error: "User not found" }, { status: 404 })
        }

        const res = NextResponse.json({ success: true, user: targetUser })
        res.cookies.set(COOKIE_NAME, targetUser.id, {
            httpOnly: true,
            sameSite: "lax",
            path: "/",
            maxAge: 60 * 60 * 4, // 4 hours
        })
        return res
    } catch (error: any) {
        return NextResponse.json({ error: error.message || "Failed to impersonate" }, { status: 500 })
    }
}

export async function DELETE() {
    const session = await rawAuth()
    if (!session?.user || (session.user as any).role !== "admin") {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const res = NextResponse.json({ success: true })
    res.cookies.delete(COOKIE_NAME)
    return res
}
