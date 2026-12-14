import { DEMO_FINAL_NUMBER } from "../src/lib/demo-final"
import { isNull, ne, or } from "drizzle-orm"
import dotenv from "dotenv"
import mysql from "mysql2/promise"
import { and, eq, count } from "drizzle-orm"
import { drizzle } from "drizzle-orm/mysql2"
import { tasks, tracks } from "../src/db/schema"
import { csharpModules, csharpTargetCounts } from "./csharp-course/catalog"

dotenv.config({ path: ".env.local", quiet: true })

async function main() {
    if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required")
    if (csharpModules.length !== csharpTargetCounts.length ||
        csharpModules.some((module, i) => module.order !== i || module.lessons.length !== csharpTargetCounts[i])) {
        throw new Error("The C# catalog is incomplete")
    }

    const connection = await mysql.createConnection(process.env.DATABASE_URL)
    const db = drizzle(connection)

    try {
        for (const table of ["tracks", "certificates"]) {
            const [columns] = await connection.execute<mysql.RowDataPacket[]>(
                "SELECT COLUMN_TYPE FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = 'course_language'",
                [table],
            )
            const type = columns[0]?.COLUMN_TYPE
            if (type === "enum('typescript','python','csharp')") continue
            if (type !== "enum('typescript','python')") throw new Error("Unexpected course_language definition in " + table)
            await connection.query("ALTER TABLE " + connection.escapeId(table) +
                " MODIFY course_language ENUM('typescript','python','csharp') NOT NULL DEFAULT 'typescript'")
        }

        const totals = await db.transaction(async tx => {
            const countActive = (language: "typescript" | "csharp") => tx.select({ order: tracks.order, total: count(tasks.id) })
                .from(tracks)
                .leftJoin(tasks, and(eq(tasks.trackId, tracks.id), eq(tasks.isActive, true), or(isNull(tasks.numbering), ne(tasks.numbering, DEMO_FINAL_NUMBER))))
                .where(and(eq(tracks.isActive, true), eq(tracks.courseLanguage, language)))
                .groupBy(tracks.order)
                .orderBy(tracks.order)
            const matches = (rows: Awaited<ReturnType<typeof countActive>>) => rows.length === csharpTargetCounts.length &&
                rows.every((row, i) => row.order === i && row.total === csharpTargetCounts[i])

            if (!matches(await countActive("typescript"))) {
                throw new Error("TypeScript course counts differ from the expected distribution")
            }

            for (const module of csharpModules) {
                const [uk, ru, en] = module.title
                const track = { order: module.order, courseLanguage: "csharp" as const, title: uk, titleRu: ru, titleEn: en, isActive: true }
                await tx.insert(tracks).values(track).onDuplicateKeyUpdate({ set: track })
                const [saved] = await tx.select({ id: tracks.id }).from(tracks)
                    .where(and(eq(tracks.title, track.title), eq(tracks.courseLanguage, "csharp"))).for("update")

                const published = await tx.select({ id: tasks.id, numbering: tasks.numbering }).from(tasks).where(eq(tasks.trackId, saved.id))
                const idsByNumber = new Map(published.map(task => [task.numbering, task.id]))
                const missing = []
                for (const [index, lesson] of module.lessons.entries()) {
                    const numbering = module.order + "." + (index + 1)
                    const task = {
                        trackId: saved.id, order: index + 1, numbering, isActive: true,
                        title: lesson.title[0], titleRu: lesson.title[1], titleEn: lesson.title[2],
                        description: lesson.description[0], descriptionRu: lesson.description[1], descriptionEn: lesson.description[2],
                        initialCode: lesson.starters[0], initialCodeRu: lesson.starters[1], initialCodeEn: lesson.starters[2],
                        expectedResult: lesson.checks,
                    }
                    const existing = idsByNumber.get(numbering)
                    if (existing) await tx.update(tasks).set(task).where(eq(tasks.id, existing))
                    else missing.push(task)
                }
                if (missing.length) await tx.insert(tasks).values(missing)
            }

            const rows = await countActive("csharp")
            if (!matches(rows)) throw new Error("C# course installation did not match the TypeScript counts")
            return rows
        })
        console.log(JSON.stringify({ course: "csharp", levels: totals, total: totals.reduce((sum, track) => sum + track.total, 0) }))
    } finally {
        await connection.end()
    }
}

main().catch(error => {
    console.error(error instanceof Error ? error.message : String(error))
    process.exitCode = 1
})
