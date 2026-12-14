
import { auth } from "@/lib/auth"
import { db } from "@/db"
import { tasks, tracks, users, taskQuestions, roles, results } from "@/db/schema"
import { eq, asc, and } from "drizzle-orm"
import { DEMO_FINAL_NUMBER } from "@/lib/demo-final"
import { notFound, redirect } from "next/navigation"
import TaskView from "@/components/task/TaskView"
import AdBlock from "@/components/ads/AdBlock"
import { checkHasAccess } from "@/lib/access"
import { getCSharpStarterVariants, getPythonStarterVariants } from "@/lib/task-draft"
import { getCourseLanguage } from "@/lib/course-language"
import { getUserPermissions } from "@/lib/permissions"
import { getLocale } from "next-intl/server"
import { FirstTaskOpened } from "@/components/layout/LearningLanguageProvider"

export const revalidate = 0

export default async function TaskPage({ params }: { params: Promise<{ id: string }> }) {
    const session = await auth()
    if (!session?.user) redirect("/")

    // Check free trial / subscription access
    const userRecord = await db.query.users.findFirst({ where: eq(users.id, session.user.id!) })
    const courseLanguage = getCourseLanguage(userRecord?.programmingLanguage)
    const hasAccess = await checkHasAccess(
        session.user.id!,
        (session.user as any).role,
        userRecord?.createdAt ?? null
    )
    if (!hasAccess) redirect("/pricing")

    const resolvedParams = await params
    const taskId = parseInt(resolvedParams.id)
    if (isNaN(taskId)) notFound()

    const task = (await db.query.tasks.findFirst({
        where: eq(tasks.id, taskId),
    })) as any;

    if (task) {
        task.taskQuestions = await db.select().from(taskQuestions)
            .where(eq(taskQuestions.taskId, taskId))
            .orderBy(asc(taskQuestions.order));
    }

    if (!task) notFound()

    const originalStarter = task.initialCode
    const locale = await getLocale()
    if (locale === 'en') {
        task.title = task.titleEn || task.title
        task.description = task.descriptionEn || task.description
        task.initialCode = task.initialCodeEn || task.initialCode
        if (task.taskQuestions?.length) {
            task.taskQuestions = task.taskQuestions.map((q: any) => ({
                ...q,
                text: q.textEn || q.text,
                options: q.optionsEn || q.options,
                correctAnswer: q.correctAnswerEn || q.correctAnswer
            }))
        }
    } else if (locale === 'ru') {
        task.title = task.titleRu || task.title
        task.description = task.descriptionRu || task.description
        task.initialCode = task.initialCodeRu || task.initialCode
        if (task.taskQuestions?.length) {
            task.taskQuestions = task.taskQuestions.map((q: any) => ({
                ...q,
                text: q.textRu || q.text,
                options: q.optionsRu || q.options,
                correctAnswer: q.correctAnswerRu || q.correctAnswer
            }))
        }
    }

    const permissions = await getUserPermissions(session.user.id!, (session.user as any).role)

    const currentTrack = task.trackId ? await db.query.tracks.findFirst({ where: eq(tracks.id, task.trackId) }) : null
    const taskLanguage = currentTrack?.courseLanguage ?? "typescript"
    if (!permissions.isAdmin && taskLanguage !== courseLanguage) notFound()

    // Access control: non-admins cannot see inactive tasks or tasks in inactive tracks or locked tracks
    if (!permissions.isAdmin) {
        if (!task.isActive) notFound()

        if (task.trackId) {
            if (!currentTrack?.isActive) notFound()

            if (!permissions.canAccessTrack(currentTrack.order)) {
                redirect("/pricing") // Redirect if track is above user's max level
            }
        }
    }

    const hasAiReview = permissions.hasAiReview

    const isProduction = process.env.NODE_ENV === "production"

    // Find next task in the same track and compute track progress
    let nextTaskData = null
    let trackInfo = null

    if (task.trackId) {
        const allTrackTasks = await db.query.tasks.findMany({
            where: (t, { and, eq }) => and(
                eq(t.trackId, task.trackId),
                eq(t.isActive, true)
            ),
            orderBy: (t, { asc }) => [asc(t.order)],
            columns: { id: true, order: true }
        })

        const currentIndex = allTrackTasks.findIndex(t => t.id === taskId)
        const trackTitle = locale === 'en' ? (currentTrack?.titleEn || currentTrack?.title) : locale === 'ru' ? (currentTrack?.titleRu || currentTrack?.title) : currentTrack?.title

        trackInfo = {
            trackTitle: trackTitle || "",
            trackOrder: currentTrack?.order ?? 1,
            taskIndex: currentIndex >= 0 ? currentIndex + 1 : 1,
            totalTasks: allTrackTasks.length,
            numbering: task.numbering || `${currentIndex + 1}`
        }

        const nextTask = await db.query.tasks.findFirst({
            where: (t, { and, eq, gt }) => and(
                eq(t.trackId, task.trackId),
                gt(t.order, task.order),
                eq(t.isActive, true)
            ),
            orderBy: (t, { asc }) => [asc(t.order)],
            columns: { id: true, title: true, titleEn: true, titleRu: true }
        })
        if (nextTask) {
            nextTaskData = {
                id: nextTask.id,
                title: locale === 'en' ? (nextTask.titleEn || nextTask.title) : locale === 'ru' ? (nextTask.titleRu || nextTask.title) : nextTask.title
            }
        }
    }

    // Fetch latest user submission for this task
    const submission = await db.query.taskSubmissions.findFirst({
        where: (ts, { and, eq }) => and(
            eq(ts.userId, session.user.id!),
            eq(ts.taskId, taskId)
        ),
        orderBy: (ts, { desc }) => [desc(ts.createdAt)]
    })

    const { expectedResult: _expectedResult, ...visibleTask } = task
    const isDemoFinal = currentTrack?.order === 1 && task.numbering === DEMO_FINAL_NUMBER
    const showDemoUpgrade = isDemoFinal && permissions.isDemo
    const passedDemoFinal = showDemoUpgrade && Boolean(await db.query.results.findFirst({
        columns: { id: true },
        where: and(eq(results.userId, session.user.id!), eq(results.taskId, taskId), eq(results.status, "passed")),
    }))

    return (
        <div>
            {!permissions.isAdmin && currentTrack && !userRecord?.learningStartedAt && <FirstTaskOpened taskId={taskId} />}
            <AdBlock placement="task" position="before" />
            <TaskView 
                task={visibleTask}
                courseLanguage={taskLanguage}
                isDemoFinal={isDemoFinal}
                showDemoUpgrade={showDemoUpgrade}
                passedDemoFinal={passedDemoFinal}
                starterVariants={taskLanguage === "python"
                    ? getPythonStarterVariants([originalStarter, task.initialCodeEn, task.initialCodeRu])
                    : taskLanguage === "csharp"
                        ? getCSharpStarterVariants([originalStarter, task.initialCodeEn, task.initialCodeRu], task.numbering)
                        : undefined}
                isProduction={isProduction} 
                nextTask={nextTaskData} 
                submission={submission as any}
                hasAiReview={hasAiReview}
                trackInfo={trackInfo}
            />
            <AdBlock placement="task" position="after" />
        </div>
    )
}
