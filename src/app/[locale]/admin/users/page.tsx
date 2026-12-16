import { db } from "@/db"
import { users, results, roles, tasks, payments, products, userProducts } from "@/db/schema"
import { count, eq, sql, desc, asc } from "drizzle-orm"
import UsersClient from "@/components/admin/UsersClient"
import { expireAllOverdueSubscriptions } from "@/lib/subscription"

export const dynamic = "force-dynamic"

export default async function AdminUsersPage() {
    await expireAllOverdueSubscriptions()
    const rawUsers = await db.select({
        id: users.id,
        name: users.name,
        firstName: users.firstName,
        lastName: users.lastName,
        email: users.email,
        image: users.image,
        phone: users.phone,
        telegram: users.telegram,
        whatsapp: users.whatsapp,
        learningPath: users.learningPath,
        programmingLanguage: users.programmingLanguage,
        interfaceLocale: users.interfaceLocale,
        role: users.role,
        dynamicRoleId: users.dynamicRoleId,
        hasActiveSubscription: sql<number>`(
            EXISTS (
                SELECT 1 FROM ${userProducts}
                INNER JOIN ${products} ON ${products.id} = ${userProducts.productId}
                WHERE ${userProducts.userId} = ${users.id}
                  AND ${products.type} = 'subscription'
                  AND ${userProducts.status} = 'active'
                  AND (${userProducts.expiresAt} IS NULL OR ${userProducts.expiresAt} > CURRENT_TIMESTAMP)
            )
            OR EXISTS (
                SELECT 1 FROM ${payments}
                INNER JOIN ${products} ON ${products.id} = ${payments.productId}
                WHERE ${payments.userId} = ${users.id}
                  AND ${products.type} = 'subscription'
                  AND ${payments.status} = 'paid'
                  AND ${payments.expiresAt} > CURRENT_TIMESTAMP
            )
        )`,
        isBlocked: users.isBlocked,
        createdAt: users.createdAt,
        lastSeenAt: users.lastSeenAt,
    })
        .from(users)
        .orderBy(desc(users.createdAt))

    const passedCounts = await db
        .select({
            userId: results.userId,
            count: sql<number>`COUNT(DISTINCT ${results.taskId})`,
        })
        .from(results)
        .where(eq(results.status, "passed"))
        .groupBy(results.userId)

    const passedMap = new Map(passedCounts.map(r => [r.userId, Number(r.count)]))

    const allUsers = rawUsers.map(u => ({
        ...u,
        hasActiveSubscription: Number(u.hasActiveSubscription) === 1,
        passedTasks: passedMap.get(u.id) ?? 0,
    }))

    const allRoles = await db.select().from(roles).orderBy(asc(roles.name))
    const totalTasksCount = await db.select({ count: count() }).from(tasks).then(r => r[0]?.count || 0)

    return <UsersClient initialUsers={allUsers} roles={allRoles} totalTasks={totalTasksCount} initialPresenceAt={Date.now()} />
}
