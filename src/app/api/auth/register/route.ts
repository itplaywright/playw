import { trackConversion } from "@/lib/track-conversion"

import { NextResponse } from "next/server"
import { db } from "@/db"
import { users } from "@/db/schema"
import { eq } from "drizzle-orm"
import bcrypt from "bcryptjs"
import { normalizedEmail, validNewPassword } from "@/lib/auth-input"

export async function POST(req: Request) {
    try {
        const body = await req.json().catch(() => null)
        const email = normalizedEmail(body?.email)
        const password = body?.password
        const firstName = body?.firstName

        if (!email || !validNewPassword(password) || (firstName != null && (typeof firstName !== "string" || firstName.trim().length > 255))) {
            return NextResponse.json({ error: "Valid email and password (6–72 bytes) required" }, { status: 400 })
        }

        const existingUser = await db.query.users.findFirst({
            where: eq(users.email, email),
        })

        if (existingUser) {
            return NextResponse.json({ error: "User already exists" }, { status: 400 })
        }

        const passwordHash = await bcrypt.hash(password, 10)

        await db.insert(users).values({
            email,
            passwordHash,
            firstName: firstName ? firstName.trim() : null,
            role: "user",
        })

        await trackConversion("sign_up", { method: "email" })
        return NextResponse.json({ success: true })
    } catch (error) {
        if (typeof error === "object" && error !== null && ("code" in error && error.code === "ER_DUP_ENTRY" || "cause" in error && (error.cause as { code?: string } | undefined)?.code === "ER_DUP_ENTRY")) {
            return NextResponse.json({ error: "User already exists" }, { status: 400 })
        }
        console.error("Registration error:", error)
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
    }
}
