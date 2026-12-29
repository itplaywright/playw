import { NextResponse } from "next/server"
import { db } from "@/db"
import { users, verificationTokens } from "@/db/schema"
import { eq, and } from "drizzle-orm"
import bcrypt from "bcryptjs"
import { normalizedEmail, validNewPassword } from "@/lib/auth-input"

export async function POST(req: Request) {
    try {
        const body = await req.json().catch(() => null)
        const email = normalizedEmail(body?.email)
        const token = typeof body?.token === "string" ? body.token.trim() : ""
        const newPassword = body?.newPassword
        if (!email || !/^[0-9a-f]{64}$/i.test(token) || !validNewPassword(newPassword)) {
            return NextResponse.json({ error: "Invalid password reset request" }, { status: 400 })
        }

        // Verify token
        const record = await db.query.verificationTokens.findFirst({
            where: and(
                eq(verificationTokens.identifier, email),
                eq(verificationTokens.token, token)
            ),
        })

        if (!record) {
            return NextResponse.json({ error: "Недійсне або вже використане посилання" }, { status: 400 })
        }

        if (new Date() > new Date(record.expires)) {
            // Delete expired token
            await db.delete(verificationTokens).where(
                and(
                    eq(verificationTokens.identifier, email),
                    eq(verificationTokens.token, token)
                )
            )
            return NextResponse.json({ error: "Термін дії посилання вичерпано. Будь ласка, надішліть новий запит." }, { status: 400 })
        }

        // Find user
        const user = await db.query.users.findFirst({
            where: eq(users.email, email),
        })

        if (!user) {
            return NextResponse.json({ error: "Користувача не знайдено" }, { status: 404 })
        }

        // Hash new password
        const passwordHash = await bcrypt.hash(newPassword, 10)

        const reset = await db.transaction(async (tx) => {
            const [result] = await tx.delete(verificationTokens).where(and(
                eq(verificationTokens.identifier, email),
                eq(verificationTokens.token, token)
            ))
            if (result.affectedRows !== 1) return false
            await tx.update(users).set({ passwordHash }).where(eq(users.id, user.id))
            return true
        })
        if (!reset) return NextResponse.json({ error: "Invalid or expired reset link" }, { status: 400 })

        return NextResponse.json({
            success: true,
            message: "Пароль успішно змінено! Тепер ви можете увійти до свого акаунту."
        })
    } catch (error) {
        console.error("Reset password error:", error)
        return NextResponse.json({ error: "Internal server error" }, { status: 500 })
    }
}
