import assert from "node:assert/strict"
import dotenv from "dotenv"
import mysql from "mysql2/promise"
import { and, eq, inArray, sql } from "drizzle-orm"
import { drizzle } from "drizzle-orm/mysql2"
import { tasks, tracks } from "../src/db/schema"
import type { Localized } from "./python-course/lesson"
import { originalCurriculum, practiceCurriculum, theoryCurriculum } from "./python-course/practice"

dotenv.config({ path: ".env.local", quiet: true })

type LessonUpdate = { id: number, description: Localized, starters: Localized }

async function updateTheory() {
    if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required")
    const connection = await mysql.createConnection(process.env.DATABASE_URL)
    const db = drizzle(connection)
    const original = originalCurriculum()
    const previousTheory = theoryCurriculum(original)
    const updated = practiceCurriculum()

    try {
        const total = await db.transaction(async tx => {
            const pythonTracks = await tx.select({ id: tracks.id, order: tracks.order })
                .from(tracks)
                .where(and(eq(tracks.courseLanguage, "python"), eq(tracks.isActive, true)))
                .for("update")
            assert.equal(pythonTracks.length, updated.length)

            const catalog = await tx.select({
                id: tasks.id,
                trackId: tasks.trackId,
                numbering: tasks.numbering,
                starter: tasks.initialCode,
                starterRu: tasks.initialCodeRu,
                starterEn: tasks.initialCodeEn,
                checks: tasks.expectedResult,
                uk: tasks.description,
                ru: tasks.descriptionRu,
                en: tasks.descriptionEn,
            }).from(tasks)
                .where(and(inArray(tasks.trackId, pythonTracks.map(track => track.id)), eq(tasks.isActive, true)))
                .for("update")

            const changes: LessonUpdate[] = []
            for (const [index, module] of updated.entries()) {
                const track = pythonTracks.find(track => track.order === module.order)
                assert.ok(track, "Missing Python level " + module.order)
                const published = catalog.filter(lesson => lesson.trackId === track.id)

                assert.equal(published.length, module.lessons.length, "Unexpected lesson count at level " + module.order)
                const publishedByNumber = new Map(published.map(lesson => [lesson.numbering, lesson]))

                for (const [lessonIndex, lesson] of module.lessons.entries()) {
                    const number = module.order + "." + (lessonIndex + 1)
                    const row = publishedByNumber.get(number)
                    assert.ok(row, "Missing Python lesson " + number)
                    assert.equal(row.checks, lesson.checks, "Grader differs for Python lesson " + number)

                    const previous = [row.uk, row.ru, row.en]
                    const before = original[index].lessons[lessonIndex].description
                    const previousDescriptions = previousTheory[index].lessons[lessonIndex].description
                    const starters = [row.starter, row.starterRu, row.starterEn]
                    const sameDescriptions = lesson.description.every((content, locale) => content === previous[locale])
                    const sameStarters = lesson.starters.every((code, locale) => code === starters[locale])
                    if (sameDescriptions && sameStarters) continue

                    assert.ok(sameDescriptions || [before, previousDescriptions].some(known =>
                        known.every((content, locale) => content === previous[locale])),
                        "Unexpected description at " + number + "; preserving existing course content")
                    assert.ok(sameStarters || (row.starter === lesson.starter
                        && [row.starterRu, row.starterEn].every(code => code === null || code === lesson.starter)),
                        "Unexpected starter at " + number + "; preserving existing course content")
                    changes.push({ id: row.id, description: lesson.description, starters: lesson.starters })
                }
            }

            for (let start = 0; start < changes.length; start += 24) {
                const batch = changes.slice(start, start + 24)
                const statement = (field: "description" | "starters", locale: number) =>
                    sql`CASE ${tasks.id} ${sql.join(batch.map(change =>
                        sql`WHEN ${change.id} THEN ${change[field][locale]}`), sql` `)} END`
                const batchIds = batch.map(change => change.id)
                await tx.update(tasks)
                    .set({
                        description: statement("description", 0),
                        descriptionRu: statement("description", 1),
                        descriptionEn: statement("description", 2),
                        initialCode: statement("starters", 0),
                        initialCodeRu: statement("starters", 1),
                        initialCodeEn: statement("starters", 2),
                    })
                    .where(inArray(tasks.id, batchIds))

                const saved = await tx.select({
                    id: tasks.id,
                    starter: tasks.initialCode,
                    starterRu: tasks.initialCodeRu,
                    starterEn: tasks.initialCodeEn,
                    uk: tasks.description,
                    ru: tasks.descriptionRu,
                    en: tasks.descriptionEn,
                }).from(tasks).where(inArray(tasks.id, batchIds))
                for (const change of batch) {
                    const record = saved.find(row => row.id === change.id)
                    assert.ok(record, "Updated lesson not found: " + change.id)
                    assert.deepEqual([record.uk, record.ru, record.en], change.description)
                    assert.deepEqual([record.starter, record.starterRu, record.starterEn], change.starters)
                }
            }

            return { verified: catalog.length, changed: changes.length }
        })

        console.log("Python practice published. Verified " + total.verified + " lessons, updated " + total.changed + ".")
    } finally {
        await connection.end()
    }
}

updateTheory().catch(error => {
    console.error(error instanceof Error ? error.message : "Python theory publication failed")
    process.exitCode = 1
})
