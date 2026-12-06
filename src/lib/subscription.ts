import { db } from "@/db"
import { users, roles } from "@/db/schema"
import { eq } from "drizzle-orm"

/**
 * Checks if a user's paid subscription has expired.
 * If expired, automatically downgrades them to the default Demo role
 * and clears subscriptionExpiresAt.
 */
export async function checkAndExpireSubscription(userId: string): Promise<boolean> {
    const user = await db.query.users.findFirst({
        where: eq(users.id, userId),
        columns: {
            id: true,
            dynamicRoleId: true,
            subscriptionExpiresAt: true,
        },
    })

    if (!user?.subscriptionExpiresAt) return false
    if (new Date(user.subscriptionExpiresAt).getTime() > Date.now()) return false

    const defaultRole = await db.query.roles.findFirst({
        where: eq(roles.isDefault, true),
        columns: { id: true },
    })

    await db
        .update(users)
        .set({
            dynamicRoleId: defaultRole?.id ?? 1,
            subscriptionExpiresAt: null,
        })
        .where(eq(users.id, userId))

    return true
}

/**
 * Batch-expires all users whose subscriptionExpiresAt is in the past.
 */
export async function expireAllOverdueSubscriptions(): Promise<number> {
    const defaultRole = await db.query.roles.findFirst({
        where: eq(roles.isDefault, true),
        columns: { id: true },
    })
    const demoRoleId = defaultRole?.id ?? 1

    const allWithExpiry = await db.query.users.findMany({
        columns: {
            id: true,
            dynamicRoleId: true,
            subscriptionExpiresAt: true,
        },
    })

    const now = Date.now()
    const expiredIds = allWithExpiry
        .filter(u => u.subscriptionExpiresAt && new Date(u.subscriptionExpiresAt).getTime() <= now)
        .map(u => u.id)

    for (const id of expiredIds) {
        await db
            .update(users)
            .set({
                dynamicRoleId: demoRoleId,
                subscriptionExpiresAt: null,
            })
            .where(eq(users.id, id))
    }

    return expiredIds.length
}
