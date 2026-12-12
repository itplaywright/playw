import { routing } from "@/i18n/routing"
import { hasLocale } from "next-intl"
import { cookies } from "next/headers"
import { rawAuth } from "@/lib/auth"
import { db } from "@/db"
import { users } from "@/db/schema"
import { eq } from "drizzle-orm"
import { NextResponse } from "next/server"

const RETURN_LOCALE = "impersonate_admin_locale"
const COOKIE_NAME = "impersonate_user_id"

export async function POST(req: Request) {
    const session = await rawAuth()
    if (!session?.user || (session.user as any).role !== "admin") {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    try {
        const { userId, adminLocale } = await req.json()
        if (!userId) {
            return NextResponse.json({ error: "Missing userId" }, { status: 400 })
        }

        const targetUser = await db.query.users.findFirst({
            where: eq(users.id, String(userId)),
            columns: { id: true, interfaceLocale: true }
        })

        if (!targetUser) {
            return NextResponse.json({ error: "User not found" }, { status: 404 })
        }

        const dashboardLocale = hasLocale(routing.locales, targetUser.interfaceLocale)
            ? targetUser.interfaceLocale : routing.defaultLocale
        const res = NextResponse.json({ success: true, dashboardLocale })
        res.cookies.set(RETURN_LOCALE, hasLocale(routing.locales, adminLocale) ? adminLocale : routing.defaultLocale, {
            httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 4,
        })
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

    const locale = (await cookies()).get(RETURN_LOCALE)?.value
    const res = NextResponse.json({ success: true, adminLocale: hasLocale(routing.locales, locale) ? locale : routing.defaultLocale })
    res.cookies.delete(RETURN_LOCALE)
    res.cookies.delete(COOKIE_NAME)
    return res
}
