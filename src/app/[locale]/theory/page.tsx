import { auth } from "@/lib/auth"
import { db } from "@/db"
import { results, taskSubmissions, tasks, tracks, users } from "@/db/schema"
import { and, asc, eq, inArray } from "drizzle-orm"
import { Link, redirect, routing } from "@/i18n/routing"
import { ArrowRight, BookOpen } from "lucide-react"
import CSharpLearning from "@/components/learning/CSharpLearning"
import { theoryTopics } from "@/components/learning/theory-topics"
import { getCourseLanguage } from "@/lib/course-language"
import { isPaidLevelOneLesson } from "@/lib/demo-lessons"
import { getUserPermissions } from "@/lib/permissions"
import { getLocale, getTranslations } from "next-intl/server"
import { hasLocale } from "next-intl"

const courseNames = {
    typescript: "TypeScript · Playwright Test",
    python: "Python · pytest",
    csharp: "C# · .NET 10 · NUnit",
}

function groupLessonTitles(lessons: { id: number; title: string }[], groupVariants: boolean) {
    const groups = new Map<string, { name: string; lessons: { id: number; title: string; variant: string }[] }>()
    for (const lesson of lessons) {
        const separator = groupVariants ? lesson.title.lastIndexOf(" · ") : -1
        const name = separator < 0 ? lesson.title : lesson.title.slice(0, separator)
        const variant = separator < 0 ? "" : lesson.title.slice(separator + 3)
        const key = variant ? `topic-${name}` : `lesson-${lesson.id}`
        const group = groups.get(key)
        const entry = { ...lesson, variant }
        if (group) group.lessons.push(entry)
        else groups.set(key, { name, lessons: [entry] })
    }
    return [...groups.values()]
}

function LessonLink({ id, label, locked }: { id: number; label: string; locked: boolean }) {
    return (
        <Link href={locked ? "/pricing" : `/tasks/${id}?from=theory`} className="flex min-h-11 items-center justify-between gap-3 py-2 text-sm hover:underline">
            {label} {locked && <span className="ml-auto text-xs font-bold text-amber-600 dark:text-amber-400">PRO</span>} <ArrowRight aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
        </Link>
    )
}

export default async function TheoryPage() {
    const [session, requestedLocale, t] = await Promise.all([auth(), getLocale(), getTranslations("Theory")])
    const locale = hasLocale(routing.locales, requestedLocale) ? requestedLocale : routing.defaultLocale
    if (!session?.user?.id) return redirect({ href: "/", locale })
    const learner = session.user as typeof session.user & { onboardingCompleted?: boolean; role?: string }
    if (!learner.onboardingCompleted) {
        return redirect({ href: "/setup", locale })
    }

    const [user, permissions] = await Promise.all([
        db.query.users.findFirst({
            where: eq(users.id, session.user.id),
            columns: { programmingLanguage: true },
        }),
        getUserPermissions(session.user.id, learner.role),
    ])
    const course = getCourseLanguage(user?.programmingLanguage)
    const rows = await db.select({
        track: { id: tracks.id, order: tracks.order, title: tracks.title, ru: tracks.titleRu, en: tracks.titleEn },
        task: { id: tasks.id, order: tasks.order, title: tasks.title, ru: tasks.titleRu, en: tasks.titleEn },
    }).from(tracks)
        .innerJoin(tasks, and(eq(tasks.trackId, tracks.id), eq(tasks.isActive, true)))
        .where(and(eq(tracks.courseLanguage, course), eq(tracks.isActive, true)))
        .orderBy(asc(tracks.order), asc(tracks.id), asc(tasks.order), asc(tasks.id))

    const paidIds = permissions.isDemo ? rows.filter(({ track, task }) =>
        isPaidLevelOneLesson(track.order, task.order)
    ).map(({ task }) => task.id) : []
    const startedIds = new Set<number | null>()
    if (paidIds.length) {
        const [attempts, submissions] = await Promise.all([
            db.selectDistinct({ id: results.taskId }).from(results)
                .where(and(eq(results.userId, permissions.userId), inArray(results.taskId, paidIds))),
            db.selectDistinct({ id: taskSubmissions.taskId }).from(taskSubmissions)
                .where(and(eq(taskSubmissions.userId, permissions.userId), inArray(taskSubmissions.taskId, paidIds))),
        ])
        for (const { id } of [...attempts, ...submissions]) startedIds.add(id)
    }
    const lockedIds = new Set(paidIds.filter(id => !startedIds.has(id)))

    const levels = new Map<number, { track: typeof rows[number]["track"]; lessons: typeof rows[number]["task"][] }>()
    for (const { track, task } of rows) {
        const level = levels.get(track.id)
        if (level) level.lessons.push(task)
        else levels.set(track.id, { track, lessons: [task] })
    }

    const title = (item: typeof rows[number]["task"]) => (locale === "uk" ? item.title : item[locale]) || item.title

    return (
        <main className="mx-auto max-w-6xl space-y-10 px-4 py-10 text-foreground sm:px-6 sm:py-14">
            <header className="space-y-4">
                <p className="flex items-center gap-2 font-semibold text-sky-600 dark:text-sky-400">
                    <BookOpen aria-hidden="true" className="size-5 shrink-0" />
                    {courseNames[course]}
                </p>
                <h1 className="text-4xl font-black tracking-tight sm:text-5xl">{t("title")}</h1>
                <p className="max-w-2xl text-muted-foreground">{t("subtitle")}</p>
                <Link href="/dashboard" className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-blue-700 px-4 font-semibold text-white hover:bg-blue-800">
                    {t("goToPractice")} <ArrowRight aria-hidden="true" className="size-4" />
                </Link>
            </header>

            <section aria-labelledby="theory-topics" className="space-y-4">
                <h2 id="theory-topics" className="text-2xl font-bold">{t("reference")}</h2>
                <div className="grid gap-4 md:grid-cols-2">
                    {(Object.keys(theoryTopics) as (keyof typeof theoryTopics)[]).map((topic) => (
                        <article key={topic} className="min-w-0 space-y-4 rounded-2xl border border-border bg-card p-4 sm:p-6">
                            <h3 className="text-lg font-bold">{t(`topics.${topic}.title`)}</h3>
                            <p className="text-sm leading-relaxed text-muted-foreground">{t(`topics.${topic}.body`)}</p>
                            <pre className="overflow-x-auto rounded-xl bg-slate-950 p-4 text-xs leading-relaxed text-slate-100" tabIndex={0} aria-label={t("codeExample")}><code>{theoryTopics[topic][course]}</code></pre>
                        </article>
                    ))}
                </div>
            </section>

            <section aria-labelledby="theory-lessons" className="space-y-4">
                <h2 id="theory-lessons" className="text-2xl font-bold">{t("lessons")}</h2>
                <p className="text-muted-foreground">{t(levels.size ? "lessonsIntro" : "empty")}</p>
                {[...levels.values()].map(({ track, lessons }) => permissions.canAccessTrack(track.order) ? (
                    <details key={track.id} className="rounded-xl border border-border bg-card px-4">
                        <summary className="cursor-pointer py-4 font-semibold">{title(track)}</summary>
                        <ul className="divide-y divide-border border-t border-border">
                            {groupLessonTitles(lessons.map((lesson) => ({ id: lesson.id, title: title(lesson) })), course === "csharp").map((group) => (
                                <li key={group.lessons[0].id}>
                                    {group.lessons.length === 1 ? (
                                        <LessonLink id={group.lessons[0].id} label={group.lessons[0].title} locked={lockedIds.has(group.lessons[0].id)} />
                                    ) : (
                                        <details>
                                            <summary className="min-h-11 cursor-pointer py-3 text-sm font-medium">{group.name}</summary>
                                            <ul className="ml-4 border-l border-border pl-3">
                                                {group.lessons.map((lesson) => (
                                                    <li key={lesson.id}><LessonLink id={lesson.id} label={lesson.variant} locked={lockedIds.has(lesson.id)} /></li>
                                                ))}
                                            </ul>
                                        </details>
                                    )}
                                </li>
                            ))}
                        </ul>
                    </details>
                ) : (
                    <div key={track.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-card px-4 py-2">
                        <span className="font-semibold">{title(track)}</span>
                        <Link href="/pricing" className="inline-flex min-h-11 items-center gap-2 text-sm text-muted-foreground hover:underline">
                            {t("lockedLevel")} <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
                        </Link>
                    </div>
                ))}
            </section>

            {course === "csharp" && (
                <details className="rounded-xl border border-border bg-card px-4">
                    <summary className="cursor-pointer py-4 font-semibold">{t("localWorkshop")}</summary>
                    <CSharpLearning locale={locale} />
                </details>
            )}
        </main>
    )
}
