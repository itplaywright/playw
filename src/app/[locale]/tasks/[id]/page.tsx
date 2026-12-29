
import { getPageSession, getLearner } from "@/lib/page-session"
import { db } from "@/db"
import { tasks, tracks, taskQuestions, results } from "@/db/schema"
import { eq, asc, and, getTableColumns } from "drizzle-orm"
import { DEMO_FINAL_NUMBER } from "@/lib/demo-final"
import { notFound, redirect } from "next/navigation"
import TaskView from "@/components/task/TaskView"
import AdBlock from "@/components/ads/AdBlock"
import { checkHasAccess } from "@/lib/access"
import { getCSharpStarterVariants, getPythonStarterVariants } from "@/lib/task-draft"
import { getTypeScriptStarterVariants, normalizeTypeScriptStarter } from "@/lib/typescript-starter"
import { getCourseLanguage } from "@/lib/course-language"
import { canAccessLesson, getUserPermissions } from "@/lib/permissions"
import { getLocale } from "next-intl/server"
import { FirstTaskOpened } from "@/components/layout/LearningLanguageProvider"
import { enrichTypescriptTheory } from "@/lib/typescript-theory-notes"
import { getHoverLesson, HOVER_LESSON_ID } from "@/lib/hover-lesson"

export const revalidate = 0

const introQuiz = {
    uk: {
        selectAnswer: "Оберіть правильну відповідь",
        description: "## Що перевіряє smoke-тест\n\nSmoke-тест швидко показує, чи працює критичний сценарій після змін. Почніть з однієї перевірки основного шляху користувача.\n\n1. `page.goto()` відкриває сторінку.\n2. `page.getByRole()` знаходить елемент за роллю та доступною назвою.\n3. `expect(page).toHaveTitle(...)` перевіряє заголовок вкладки.\n\n**Оберіть відповіді на запитання. Писати код у цьому уроці не потрібно.**",
        question: "Сторінка відкрилася, але має неправильний заголовок. Який рядок виявить помилку?",
        explanation: "Перехід може пройти успішно навіть із неправильним заголовком. Саме toHaveTitle порівнює заголовок із очікуванням.",
        action: "Написати першу перевірку",
    },
    ru: {
        selectAnswer: "Выберите правильный ответ",
        description: "## Что проверяет smoke-тест\n\nSmoke-тест быстро показывает, работает ли критический сценарий после изменений. Начните с одной проверки основного пользовательского пути.\n\n1. `page.goto()` открывает страницу.\n2. `page.getByRole()` находит элемент по роли и доступному имени.\n3. `expect(page).toHaveTitle(...)` проверяет заголовок вкладки.\n\n**Выберите ответы на вопросы. Писать код в этом уроке не нужно.**",
        question: "Страница открылась, но у неё неправильный заголовок. Какая строка выявит ошибку?",
        explanation: "Переход может пройти успешно даже с неправильным заголовком. Именно toHaveTitle сравнивает заголовок с ожиданием.",
        action: "Написать первую проверку",
    },
    en: {
        selectAnswer: "Choose the correct answer",
        description: "## What a smoke test checks\n\nA smoke test gives quick feedback on whether a critical journey still works after a change. Start with one check for a core user journey.\n\n1. `page.goto()` opens the page.\n2. `page.getByRole()` finds an element by its role and accessible name.\n3. `expect(page).toHaveTitle(...)` checks the browser tab title.\n\n**Choose the answers to the questions. This lesson is a quiz.**",
        question: "The page opens, but its title is wrong. Which line catches the problem?",
        explanation: "Navigation can succeed with the wrong page title. The toHaveTitle assertion compares the title against the expected value.",
        action: "Write your first check",
    },
}

export default async function TaskPage({ params }: { params: Promise<{ id: string }> }) {
    const session = await getPageSession()
    if (!session?.user) redirect("/")

    // Check free trial / subscription access
    const userRecord = await getLearner(session.user.id!)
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

    const [row] = await db.select({
        task: getTableColumns(tasks),
        track: {
            id: tracks.id, order: tracks.order, isActive: tracks.isActive, courseLanguage: tracks.courseLanguage,
            title: tracks.title, titleEn: tracks.titleEn, titleRu: tracks.titleRu,
        },
    }).from(tasks).leftJoin(tracks, eq(tracks.id, tasks.trackId)).where(eq(tasks.id, taskId)).limit(1)
    if (!row) notFound()
    const currentTrack = row.track
    const task = row.task as any

    task.taskQuestions = await db.select().from(taskQuestions)
        .where(eq(taskQuestions.taskId, taskId))
        .orderBy(asc(taskQuestions.order))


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

    const taskLanguage = currentTrack?.courseLanguage ?? "typescript"
    if (!permissions.isAdmin && taskLanguage !== courseLanguage) notFound()
    const isHoverLesson = taskLanguage === "typescript" && taskId === HOVER_LESSON_ID
    if (isHoverLesson) Object.assign(task, getHoverLesson(locale))
    if (taskLanguage === "typescript") {
        task.description = enrichTypescriptTheory(task.id, locale, task.description || "")
    }

    const intro = task.id === 1023 && task.type === "quiz" && taskLanguage === "typescript"
        ? introQuiz[locale === "ru" || locale === "en" ? locale : "uk"]
        : null
    if (intro) {
        // Keep the worked example and remove the coding exercise from the quiz.
        const originalDescription: string = task.description || ""
        const example = originalDescription.match(/```typescript\r?\n[\s\S]*?\r?\n```/)?.[0]
        task.description = [intro.description, example].filter(Boolean).join("\n\n")
        const correctAnswer = "await expect(page).toHaveTitle(/TodoMVC/)"
        const existingQuestions = task.taskQuestions?.length ? task.taskQuestions
            : task.options && task.correctAnswer ? [{
                id: -1,
                text: intro.selectAnswer,
                options: task.options,
                correctAnswer: task.correctAnswer,
            }] : []
        task.taskQuestions = [...existingQuestions, {
            id: -taskId,
            text: intro.question,
            options: ["await page.goto(url)", correctAnswer, "page.getByRole('heading')"],
            correctAnswer,
            explanation: intro.explanation,
        }]
    }

    // Access control: non-admins cannot see inactive tasks or tasks in inactive tracks or locked tracks
    if (!permissions.isAdmin) {
        if (!task.isActive) notFound()

        if (task.trackId) {
            if (!currentTrack?.isActive) notFound()

            if (!await canAccessLesson(permissions, currentTrack.order, task.order, taskId)) {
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
            columns: { id: true, order: true, title: true, titleEn: true, titleRu: true }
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

        const nextTask = task.order == null ? undefined
            : allTrackTasks.find(candidate => candidate.order != null && candidate.order > task.order)
        if (nextTask) {
            nextTaskData = {
                id: nextTask.id,
                locked: !await canAccessLesson(permissions, currentTrack?.order ?? null, nextTask.order, nextTask.id),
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

    const visibleTask = {
        id: task.id, trackId: task.trackId, title: task.title, description: task.description,
        initialCode: taskLanguage === "typescript" && task.type === "code" ? normalizeTypeScriptStarter(task.initialCode) : task.initialCode, type: task.type, options: task.options, correctAnswer: task.correctAnswer,
        videoUrl: task.videoUrl, order: task.order, numbering: task.numbering,
        taskQuestions: task.taskQuestions.map(({ id, text, options, correctAnswer, explanation }: typeof taskQuestions.$inferSelect & { explanation?: string }) =>
            ({ id, text, options, correctAnswer, explanation })),
    }
    const isDemoFinal = currentTrack?.order === 1 && task.numbering === DEMO_FINAL_NUMBER
    const showDemoUpgrade = permissions.isDemo && (isDemoFinal || nextTaskData?.locked === true)
    const hasPassed = (showDemoUpgrade || task.type === "quiz") && Boolean(await db.query.results.findFirst({
        columns: { id: true },
        where: and(eq(results.userId, session.user.id!), eq(results.taskId, taskId), eq(results.status, "passed")),
    }))
    const passedDemoFinal = showDemoUpgrade && hasPassed
    const quizAlreadyPassed = task.type === "quiz" && hasPassed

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
                quizAlreadyPassed={quizAlreadyPassed}
                starterVariants={taskLanguage === "python"
                    ? getPythonStarterVariants([originalStarter, task.initialCodeEn, task.initialCodeRu])
                    : taskLanguage === "csharp"
                        ? getCSharpStarterVariants([originalStarter, task.initialCodeEn, task.initialCodeRu], task.numbering)
                        : getTypeScriptStarterVariants([originalStarter, task.initialCode, task.initialCodeEn, task.initialCodeRu])}
                isProduction={isProduction} 
                nextTask={nextTaskData} 
                nextTaskLabel={intro && nextTaskData?.id === 91 ? intro.action : undefined}
                submission={submission as any}
                hasAiReview={hasAiReview}
                trackInfo={trackInfo}
            />
            <AdBlock placement="task" position="after" />
        </div>
    )
}
