import { auth } from "@/lib/auth"
import { db } from "@/db"
import { projectBoards, tasks, tracks, results, users, roles, projectBoardRoles, projectBoardUsers } from "@/db/schema"
import { redirect } from "next/navigation"
import { eq, desc, asc, or, and, isNull, inArray } from "drizzle-orm"
import ProjectsClient from "@/components/projects/ProjectsClient"
import { checkHasAccess } from "@/lib/access"
import { getCourseLanguage } from "@/lib/course-language"
import { getUserPermissions } from "@/lib/permissions"

export default async function ProjectsPage({ params }: { params: Promise<{ locale: string }> }) {
    const { locale } = await params
    const session = await auth()
    if (!session?.user) {
        redirect("/")
    }

    const userWithRole = (await db.select({
        id: users.id,
        programmingLanguage: users.programmingLanguage,
        createdAt: users.createdAt,
        dynamicRole: {
            id: roles.id,
            name: roles.name,
            maxTrackOrder: roles.maxTrackOrder,
            hasPracticeAccess: roles.hasPracticeAccess,
        }
    })
        .from(users)
        .leftJoin(roles, eq(users.dynamicRoleId, roles.id))
        .where(eq(users.id, session.user.id!)))[0] as any;

    // Check free trial / subscription access
    const hasAccess = await checkHasAccess(
        session.user.id!,
        (session.user as any).role,
        userWithRole?.createdAt ?? null
    )
    if (!hasAccess) redirect("/pricing")

    const permissions = await getUserPermissions(session.user.id!, (session.user as any).role)

    const courseLanguage = getCourseLanguage(userWithRole?.programmingLanguage)
    const allTracks = await db.select().from(tracks)
        .where(eq(tracks.courseLanguage, courseLanguage))
        .orderBy(asc(tracks.order))
    const courseTrackIds = new Set(allTracks.map(track => track.id))
    const allTasks = (await db.select().from(tasks).orderBy(asc(tasks.order)))
        .filter(task => task.trackId === null ? courseLanguage === "typescript" : courseTrackIds.has(task.trackId))
    const userResults = await db.select().from(results).where(eq(results.userId, session.user.id!))
    
    const isAdmin = (session.user as any).role === "admin"

    // Resolve effective role: use the user's dynamic role, or fall back to the default role (Demo)
    let effectiveRoleId = userWithRole?.dynamicRole?.id
    if (!effectiveRoleId) {
        const [defaultRole] = await db
            .select({ id: roles.id })
            .from(roles)
            .where(eq(roles.isDefault, true))
            .limit(1)
        effectiveRoleId = defaultRole?.id
    }

    // Fetch boards with access control
    let boards;
    if (isAdmin) {
        boards = await db.select().from(projectBoards).orderBy(desc(projectBoards.createdAt))
    } else {
        // Boards matching user's role OR specifically assigned to user
        const conditions = []
        
        // 1. Direct User Assignment
        conditions.push(inArray(projectBoards.id, 
            db.select({ id: projectBoardUsers.boardId })
              .from(projectBoardUsers)
              .where(eq(projectBoardUsers.userId, session.user.id!))
        ))

        // 2. Role Based Assignment — use dynamicRole OR fall back to default role (Demo)
        if (effectiveRoleId) {
            conditions.push(inArray(projectBoards.id, 
                db.select({ id: projectBoardRoles.boardId })
                  .from(projectBoardRoles)
                  .where(eq(projectBoardRoles.roleId, effectiveRoleId))
            ))
        }

        boards = await db.select()
            .from(projectBoards)
            .where(or(...conditions))
            .orderBy(desc(projectBoards.createdAt));
    }

    const localizedTracks = allTracks.map(t => ({
        ...t,
        title: locale === 'en' ? (t.titleEn || t.title) : locale === 'ru' ? (t.titleRu || t.title) : t.title,
        description: locale === 'en' ? (t.descriptionEn || t.description) : locale === 'ru' ? (t.descriptionRu || t.description) : t.description,
    }))

    const localizedBoards = boards.map(b => ({
        ...b,
        title: locale === 'en' ? (b.titleEn || b.title) : locale === 'ru' ? (b.titleRu || b.title) : b.title,
        description: locale === 'en' ? (b.descriptionEn || b.description) : locale === 'ru' ? (b.descriptionRu || b.description) : b.description,
    }))

    const visibleTracks = isAdmin ? localizedTracks : localizedTracks.filter(t => t.isActive)
    const visibleTasks = isAdmin ? allTasks : allTasks.filter(t => t.isActive)

    // Pre-compute status map
    const statusMap: Record<number, "completed" | "in_progress" | "not_started"> = {}
    for (const task of visibleTasks) {
        const taskResults = userResults.filter(r => r.taskId === task.id)
        if (taskResults.some(r => r.status === 'passed')) {
            statusMap[task.id] = "completed"
        } else if (taskResults.length > 0) {
            statusMap[task.id] = "in_progress"
        } else {
            statusMap[task.id] = "not_started"
        }
    }

    const allRoles = await db.select().from(roles).orderBy(asc(roles.name))
    const allUsers = await db.select({ id: users.id, name: users.name, email: users.email }).from(users).orderBy(asc(users.name))

    return (
        <ProjectsClient
            initialBoards={localizedBoards as any}
            isAdmin={isAdmin}
            tracks={visibleTracks as any}
            tasks={visibleTasks as any}
            statusMap={statusMap}
            userName={session.user.name}
            userImage={session.user.image}
            role={{
                id: permissions.roleId ?? 1,
                name: permissions.roleName,
                maxTrackOrder: permissions.maxTrackOrder,
                hasPracticeAccess: permissions.hasPracticeAccess,
            }}
            allRoles={allRoles as any}
            allUsers={allUsers as any}
            hasPracticeAccess={permissions.hasPracticeAccess}
            hasInterviewAccess={permissions.hasInterviewAccess}
            isSubscriptionExpired={permissions.isSubscriptionExpired}
            subscriptionExpiresAt={permissions.subscriptionExpiresAt}
        />
    )
}
