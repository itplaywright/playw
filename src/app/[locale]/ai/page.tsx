import { eq } from "drizzle-orm"
import { getLocale } from "next-intl/server"
import { redirect } from "next/navigation"
import { auth } from "@/lib/auth"
import { db } from "@/db"
import { users } from "@/db/schema"
import { getCourseLanguage } from "@/lib/course-language"
import { getUserPermissions } from "@/lib/permissions"
import { demoLessons, demoMissions } from "@/lib/ai-module"
import { missionsFor } from "./missions"
import Lab from "./Lab"
import { lessonsFor } from "./lessons"
import Workshop from "./Workshop"

export default async function AiPage() {
    const session = await auth()
    const locale = await getLocale()
    const id = session?.user?.id
    if (!id) redirect(`/${locale}/login`)
    const user = await db.query.users.findFirst({
        where: eq(users.id, id),
        columns: { programmingLanguage: true, role: true, onboardingCompleted: true, isBlocked: true },
    })
    if (!user || user.isBlocked) redirect(`/${locale}`)
    if (!user.onboardingCompleted && user.role !== "admin") redirect(`/${locale}/setup`)
    const permissions = await getUserPermissions(id, user.role)
    const language = getCourseLanguage(user.programmingLanguage)
    const lessons = lessonsFor(locale, language)
    const available = permissions.isDemo ? lessons.slice(0, demoLessons) : lessons
    const stack = {
        typescript: "TypeScript · @playwright/test",
        python: "Python · pytest-playwright (sync)",
        csharp: "C# · Microsoft.Playwright.NUnit",
    }[language]
    const missions = missionsFor(locale, language)
    const playable = permissions.isDemo ? missions.slice(0, demoMissions) : missions
    return (
        <Lab key={id + language + locale + playable.length} stack={stack} missions={playable}
            titles={missions.map(item => item.title)} storageKey={`ai-lab:v1:${id}:${language}`}>
            <Workshop stack={stack} lessons={available}
                titles={lessons.map(item => item.title)} storageKey={`ai-lessons:v1:${id}:${language}`} />
        </Lab>
    )
}
