import { db } from "@/db"
import { users, payments } from "@/db/schema"
import { auth } from "@/lib/auth"
import { getCourseLanguage } from "@/lib/course-language"
import { getCourseProgress } from "@/lib/course-progress"
import { getUserPermissions } from "@/lib/permissions"
import { and, eq, gt, gte, isNull } from "drizzle-orm"

async function accountKey(userId: string) {
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("milestones:" + userId))
    return Buffer.from(digest).toString("hex").slice(0, 24)
}

export async function GET(req: Request) {
    const session = await auth()
    const user = session?.user
    if (!user?.id || ("isImpersonating" in user && user.isImpersonating)) return new Response(null, { status: 403 })
    const since = Number(new URL(req.url).searchParams.get("since"))
    if (!Number.isSafeInteger(since) || since <= 0) return new Response(null, { status: 400 })
    const [profile] = await db.select({
        role: users.role, blocked: users.isBlocked, course: users.programmingLanguage,
        oauth: isNull(users.passwordHash), created: users.createdAt, started: users.learningStartedAt,
    }).from(users).where(eq(users.id, user.id))
    if (!profile || profile.blocked || profile.role === "admin") return new Response(null, { status: 403 })

    const course = getCourseLanguage(profile.course)
    const progress = profile.started ? await getCourseProgress(user.id, course, await getUserPermissions(user.id, profile.role)) : null
    const paid = await db.select({
        transaction: payments.id, product: payments.productId, currency: payments.currency, amount: payments.amount,
    }).from(payments).where(and(eq(payments.userId, user.id), eq(payments.status, "paid"),
        gt(payments.amount, 0), gte(payments.paidAt, new Date(since))))
    const recent = (date?: Date | null) => Boolean(date && new Date(date).getTime() >= since)
    return Response.json({
        course, signup: Boolean(profile.oauth) && recent(profile.created),
        started: recent(profile.started),
        first: recent(progress?.first?.at) ? progress?.first?.id : null,
        demo: recent(progress?.demoAt), paid,
        // Only used for local deduplication. Never pass this key to analytics.
        account: await accountKey(user.id),
    }, { headers: { "Cache-Control": "private, no-store" } })
}
