import assert from "node:assert/strict"
import dotenv from "dotenv"
import { createConnection, type RowDataPacket } from "mysql2/promise"
import { getTaskRequirements } from "../src/lib/task-requirements"
import { enrichTypescriptTheory } from "../src/lib/typescript-theory-notes"

dotenv.config({ path: ".env.local", quiet: true })

interface Lesson extends RowDataPacket {
    id: number
    track_id: number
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

function requirementPhrases(markdown: string) {
    const acceptance = /^#{2,6}[^\S\r\n]+Acceptance criteria[^\S\r\n]*\r?\n([\s\S]*?)(?=^#{2,6}\s|(?![\s\S]))/im.exec(markdown)?.[1] ?? ""
    const words = (getTaskRequirements(markdown) + "\n" + acceptance).toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []
    return new Set(words.slice(1).map((word, i) => words[i] + " " + word))
}

function findPreparedSteps(starter: string) {
    const lines = starter.split(/\r?\n/)
    return lines.flatMap((line, index) => {
        const next = lines[index + 1]?.trim() ?? ""
        if (!/^\s*(?:\/\/|#)\s*TODO\b/i.test(line) || /TODO|insert code|write code|enter code|fill code|your code|встав|заміни|замени|fix the incorrect/i.test(line.replace(/TODO/i, "") + next)) return []
        const navigation = /navigate|visit|відкри|перейді|перейди|откро|откры/i.test(line)
            && /^(?:await\s+)?(?:page\.goto|Page\.GotoAsync)\(/.test(next)
        const locator = /locate|locator|знайді|найди|локатор/i.test(line)
            && /^(?:const |var )?\w+\s*=\s*(?:page|Page)\.(?:locator|getBy\w+|Locator|GetBy\w+|get_by_\w+)\(/.test(next)
        const assertion = /assert|verif|перевір|перевірте|проверь|убедитесь/i.test(line)
            && /^(?:await\s+)?(?:expect|Expect|Assert\.\w+)\s*\(|^assert\s+/.test(next)
        const interaction = /click|hover|reload|viewport|заповн|натис|перезавантаж|навед|заполн|нажм|клик|перезагруз/i.test(line)
            && /^(?:await\s+)?\w+(?:\.\w+)*\.(?:setViewportSize|reload|click|dblclick|hover|check|uncheck|fill|press|selectOption)(?:Async)?\s*\(/i.test(next)
        return navigation || locator || assertion || interaction ? [index + 1] : []
    })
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
            SELECT t.id, t.track_id, t.numbering, t.type, tr.course_language AS stack, t.expected_result,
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
        const preparedStepsToReview: { lesson: string; locale: string; lines: number[] }[] = []
        const numbering = new Map<string, number[]>()
        const graders = new Map<string, number[]>()
        const candidates: { id: number; stack: Lesson["stack"]; phrases: Set<string> }[] = []
        for (const lesson of lessons) {
            counts.set(lesson.stack, (counts.get(lesson.stack) ?? 0) + 1)
            const name = `${lesson.stack} ${lesson.numbering} (#${lesson.id})`
            if (lesson.numbering) {
                const key = `${lesson.stack} / ${lesson.track_id} / ${lesson.numbering}`
                const ids = numbering.get(key) ?? []
                ids.push(lesson.id)
                numbering.set(key, ids)
            }
            if (lesson.type === "code" && lesson.description_en) {
                const phrases = requirementPhrases(lesson.description_en)
                if (phrases.size >= 12) candidates.push({ id: lesson.id, stack: lesson.stack, phrases })
            }
            if (lesson.type === "code" && lesson.expected_result?.trim()) {
                const key = lesson.stack + "\n" + lesson.expected_result.trim()
                const ids = graders.get(key) ?? []
                ids.push(lesson.id)
                graders.set(key, ids)
            }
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
                if (lesson.type === "code" && starter) {
                    const lines = findPreparedSteps(starter)
                    if (lines.length) preparedStepsToReview.push({ lesson: name, locale, lines })
                }
                const visibleTheory = lesson.stack === "typescript"
                    ? enrichTypescriptTheory(lesson.id, locale, description ?? "")
                    : description ?? ""
                const words = proseWords(visibleTheory)
                if (words < 90) shortTheory.push(`${name} ${locale}: ${words} words`)
            }
        }
        const similarExercises = []
        for (const [index, first] of candidates.entries()) {
            for (const second of candidates.slice(index + 1)) {
                if (first.stack !== second.stack) continue
                const shared = [...first.phrases].filter(phrase => second.phrases.has(phrase)).length
                const similarity = shared / (first.phrases.size + second.phrases.size - shared)
                if (similarity >= 0.55) similarExercises.push({ ids: [first.id, second.id], similarity: Math.round(similarity * 100) })
            }
        }
        const duplicateNumbers = Object.fromEntries([...numbering].filter(([, ids]) => ids.length > 1))
        const sharedGraders = [...graders.values()].filter(ids => ids.length > 1)
        console.log(JSON.stringify({
            lessons: Object.fromEntries(counts), shortTheory, missingContent, missingGraders,
            duplicateNumbers, similarExercises, sharedGraders, preparedStepsToReview,
        }, null, 2))
        if (missingContent.length || missingGraders.length) process.exitCode = 1
    } finally {
        await db.end()
    }
}

main().catch(error => {
    console.error(error instanceof Error ? error.message : String(error))
    process.exitCode = 1
})
