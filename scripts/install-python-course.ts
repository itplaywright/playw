import { DEMO_FINAL_NUMBER } from "../src/lib/demo-final"
import { isNull, ne, or } from "drizzle-orm"
import dotenv from "dotenv"
import mysql from "mysql2/promise"
import { and, count, eq } from "drizzle-orm"
import { drizzle } from "drizzle-orm/mysql2"
import { tasks, tracks } from "../src/db/schema"
import { targetCounts } from "./python-course/catalog"
import { practiceCurriculum } from "./python-course/practice"

dotenv.config({ path: ".env.local" })

async function install() {
    if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required")
    const connection = await mysql.createConnection(process.env.DATABASE_URL)
    const db = drizzle(connection)

    try {
        for (const table of ["tracks", "certificates"] as const) {
            const [columns] = await connection.execute<mysql.RowDataPacket[]>(
                "SELECT COLUMN_NAME FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = 'course_language'",
                [table],
            )
            if (!columns.length) {
                await connection.query(
                    "ALTER TABLE " + connection.escapeId(table) +
                    " ADD COLUMN course_language ENUM('typescript', 'python') NOT NULL DEFAULT 'typescript'",
                )
            }
        }

        const expanded = practiceCurriculum()
        for (const module of expanded) {
            if (module.lessons.length !== targetCounts[module.order]) {
                throw new Error("Invalid Python lesson count at level " + module.order + ": " + module.lessons.length)
            }
        }

        await db.transaction(async tx => {
            const countActiveLessons = (courseLanguage: "typescript" | "python") => tx
                .select({ level: tracks.order, total: count(tasks.id) })
                .from(tracks)
                .leftJoin(tasks, and(eq(tasks.trackId, tracks.id), eq(tasks.isActive, true), or(isNull(tasks.numbering), ne(tasks.numbering, DEMO_FINAL_NUMBER))))
                .where(and(eq(tracks.isActive, true), eq(tracks.courseLanguage, courseLanguage)))
                .groupBy(tracks.order)
                .orderBy(tracks.order)
            const matchesCatalog = (rows: Awaited<ReturnType<typeof countActiveLessons>>) =>
                rows.length === targetCounts.length && rows.every((row, index) => row.level === index && row.total === targetCounts[index])

            if (!matchesCatalog(await countActiveLessons("typescript"))) {
                throw new Error("The active TypeScript catalog differs from the expected per-level lesson counts.")
            }

            for (const module of expanded) {
                const track = {
                    courseLanguage: "python" as const,
                    order: module.order,
                    title: module.title[0],
                    titleRu: module.title[1],
                    titleEn: module.title[2],
                    isActive: true,
                }
                await tx.insert(tracks).values(track).onDuplicateKeyUpdate({ set: track })
                const [saved] = await tx.select({ id: tracks.id }).from(tracks)
                    .where(and(eq(tracks.title, track.title), eq(tracks.courseLanguage, "python"))).for("update")

                const published = await tx.select({ numbering: tasks.numbering }).from(tasks)
                    .where(eq(tasks.trackId, saved.id))
                const publishedNumbers = new Set(published.map(task => task.numbering))
                const missing = module.lessons.flatMap((lesson, index) => {
                    const numbering = module.order + "." + (index + 1)
                    if (publishedNumbers.has(numbering)) return []

                    return [{
                        trackId: saved.id,
                        order: index + 1,
                        numbering,
                        title: lesson.title[0],
                        titleRu: lesson.title[1],
                        titleEn: lesson.title[2],
                        description: lesson.description[0],
                        descriptionRu: lesson.description[1],
                        descriptionEn: lesson.description[2],
                        initialCode: lesson.starters[0],
                        initialCodeRu: lesson.starters[1],
                        initialCodeEn: lesson.starters[2],
                        expectedResult: lesson.checks,
                        isActive: true,
                    }]
                })
                if (missing.length) await tx.insert(tasks).values(missing)
            }

            if (!matchesCatalog(await countActiveLessons("python"))) {
                throw new Error("The active Python catalog did not match TypeScript; no lesson changes were saved.")
            }
        })
        console.log("Python catalog matches TypeScript: " + targetCounts.reduce((total, size) => total + size, 0) + " active lessons.")
    } finally {
        await connection.end()
    }
}

install().catch(error => {
    console.error(error instanceof Error ? error.message : "Python course installation failed")
    process.exitCode = 1
})
