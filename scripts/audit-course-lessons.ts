import assert from "node:assert/strict"
import dotenv from "dotenv"
import { createConnection, type RowDataPacket } from "mysql2/promise"
import { getTaskRequirements } from "../src/lib/task-requirements"
import { enrichTypescriptTheory } from "../src/lib/typescript-theory-notes"

dotenv.config({ path: ".env.local", quiet: true })

interface Lesson extends RowDataPacket {
    id: number
    numbering: string
    type: "quiz" | "code"
    stack: "typescript" | "python" | "csharp"
    expected_result: string | null
    description: string | null
    description_ru: string | null
    description_en: string | null
    initial_code: string | null
    initial_code_ru: string | null
    initial_code_en: string | null
}

function proseWords(markdown: string) {
    return markdown.replace(/```[\s\S]*?```/g, " ").match(/[\p{L}\p{N}]+/gu)?.length ?? 0
}

async function main() {
    assert.equal(
        getTaskRequirements("## Theory\nSee https://example.com.\n```ts\n### Task\n```\n### 🎯 Task\nUse page.setContent.\n### Notes\nSample only."),
        "Use page.setContent.",
    )
    assert.equal(getTaskRequirements("### Задание\nНажмите Enter."), "Нажмите Enter.")
    assert.equal(getTaskRequirements("The entire lesson is a legacy prompt."), "The entire lesson is a legacy prompt.")

    if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required")
    const db = await createConnection(process.env.DATABASE_URL)
    try {
        const [lessons] = await db.query<Lesson[]>(`
            SELECT t.id, t.numbering, t.type, tr.course_language AS stack, t.expected_result,
                   t.description, t.description_ru, t.description_en,
                   t.initial_code, t.initial_code_ru, t.initial_code_en
            FROM tasks t INNER JOIN tracks tr ON tr.id = t.track_id
            WHERE t.is_active = 1 AND tr.is_active = 1
            ORDER BY tr.course_language, tr.\`order\`, t.\`order\`, t.id
        `)
        const counts = new Map<string, number>()
        const shortTheory: string[] = []
        const missingContent: string[] = []
        const missingGraders: string[] = []
        for (const lesson of lessons) {
            counts.set(lesson.stack, (counts.get(lesson.stack) ?? 0) + 1)
            const name = `${lesson.stack} ${lesson.numbering} (#${lesson.id})`
            if (lesson.type === "code" && lesson.stack !== "typescript" && !lesson.expected_result?.trim()) {
                missingGraders.push(name)
            }
            for (const [locale, description, starter] of [
                ["uk", lesson.description, lesson.initial_code],
                ["ru", lesson.description_ru, lesson.initial_code_ru],
                ["en", lesson.description_en, lesson.initial_code_en],
            ] as const) {
                if (!description?.trim() || (lesson.type === "code" && !starter?.trim())) {
                    missingContent.push(`${name} ${locale}`)
                }
                const visibleTheory = lesson.stack === "typescript"
                    ? enrichTypescriptTheory(lesson.id, locale, description ?? "")
                    : description ?? ""
                const words = proseWords(visibleTheory)
                if (words < 90) shortTheory.push(`${name} ${locale}: ${words} words`)
            }
        }
        console.log(JSON.stringify({ lessons: Object.fromEntries(counts), shortTheory, missingContent, missingGraders }, null, 2))
        if (missingContent.length || missingGraders.length) process.exitCode = 1
    } finally {
        await db.end()
    }
}

main().catch(error => {
    console.error(error instanceof Error ? error.message : String(error))
    process.exitCode = 1
})
