import { siteOrigin } from "@/lib/site-url"
import { NextResponse } from "next/server"
import { db } from "@/db"
import { users, verificationTokens } from "@/db/schema"
import { and, eq } from "drizzle-orm"
import crypto from "crypto"
import { sendPasswordResetEmail } from "@/lib/email"
import { normalizedEmail, resetLocale } from "@/lib/auth-input"

export async function POST(req: Request) {
    try {
        const body = await req.json().catch(() => null)
        const email = normalizedEmail(body?.email)
        const locale = resetLocale(body?.locale)
        if (!email) return NextResponse.json({ error: "Valid email is required" }, { status: 400 })
        if (!process.env.SMTP_USER || !process.env.SMTP_PASSWORD) {
            return NextResponse.json({ error: "Password reset is temporarily unavailable" }, { status: 503 })
        }

        const user = await db.query.users.findFirst({ where: eq(users.email, email) })
        if (!user || user.isBlocked) return NextResponse.json({ success: true })

        // Generate secure 32-byte hex token
        const token = crypto.randomBytes(32).toString("hex")
        const expires = new Date(Date.now() + 60 * 60 * 1000) // 1 hour

        // Clear existing tokens for this email
        await db.delete(verificationTokens).where(eq(verificationTokens.identifier, email))

        // Save new token
        await db.insert(verificationTokens).values({
            identifier: email,
            token,
            expires,
        })

        // Determine base URL
        const baseUrl = siteOrigin

        const resetLink = `${baseUrl}/${locale}/reset-password?token=${token}&email=${encodeURIComponent(email)}`

        const emailSent = await sendPasswordResetEmail({
            toEmail: email,
            userName: user.firstName || user.name || email.split("@")[0],
            resetLink,
        })

        if (!emailSent) {
            await db.delete(verificationTokens).where(and(eq(verificationTokens.identifier, email), eq(verificationTokens.token, token)))
        }
        // Never return a reset token or reveal whether the address exists.
        return NextResponse.json({ success: true })
    } catch (error) {
        console.error("Forgot password error:", error)
        return NextResponse.json({ error: "Internal server error" }, { status: 500 })
    }
}
