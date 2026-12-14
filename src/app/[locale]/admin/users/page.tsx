import { db } from "@/db"
import { users, results, roles, tasks } from "@/db/schema"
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
        passedTasks: passedMap.get(u.id) ?? 0,
    }))

    const allRoles = await db.select().from(roles).orderBy(asc(roles.name))
    const totalTasksCount = await db.select({ count: count() }).from(tasks).then(r => r[0]?.count || 0)

    return <UsersClient initialUsers={allUsers} roles={allRoles} totalTasks={totalTasksCount} initialPresenceAt={Date.now()} />
}
