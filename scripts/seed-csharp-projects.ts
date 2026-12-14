import { createConnection, type RowDataPacket } from "mysql2/promise"
import { crossStackCiBrief, crossStackCiTitle, csharpProjectExercises, getCSharpProjectTitle } from "../src/lib/csharpProjectExercises"

const boardTitles = [
    [1, /^FinMore/i],
    [2, /^Premier Online.*Event Registration/i],
    [3, /^Playwright Платформа/i],
    [4, /^Premier Online.*Спортив/i],
] as const

async function main() {
    if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required")
    const db = await createConnection(process.env.DATABASE_URL)
    try {
        await db.beginTransaction()
        const [roles] = await db.execute<RowDataPacket[]>(
            "SELECT r.id FROM roles r JOIN project_board_roles b ON b.role_id = r.id WHERE b.board_id = 4 AND (LOWER(r.name) = 'pro' OR LOWER(r.name) LIKE 'pro %') ORDER BY r.id"
        )
        if (!roles.length) throw new Error("Premier Online has no assigned PRO role")
        const proRoleIds = roles.map(role => role.id).join(",")
        let inserted = 0
        let updated = 0
        for (const [boardId, title] of boardTitles) {
            const [boards] = await db.execute<RowDataPacket[]>("SELECT title FROM project_boards WHERE id = ? FOR UPDATE", [boardId])
            if (!boards[0] || !title.test(boards[0].title)) throw new Error("Unexpected board: " + boardId)
            const [columns] = await db.execute<RowDataPacket[]>(
                "SELECT id FROM project_columns WHERE board_id = ? ORDER BY `order`, id LIMIT 1", [boardId],
            )
            if (!columns.length) throw new Error("No To Do column for board " + boardId)
            for (const exercise of csharpProjectExercises.filter(card => card.boardId === boardId)) {
                const [uk, ru, en] = getCSharpProjectTitle(exercise)
                const [description, descriptionRu, descriptionEn] = exercise.brief
                const [existing] = await db.execute<RowDataPacket[]>(
                    "SELECT id, title, creator_id, target_role_ids FROM project_tasks WHERE board_id = ? AND title IN (?, ?)",
                    [boardId, uk, exercise.legacyTitle ?? uk],
                )
                const targetRoleIds = exercise.pro ? proRoleIds : "all"
                if (existing.length) {
                    if (existing.length !== 1 || existing[0].creator_id ||
                        (existing[0].target_role_ids !== targetRoleIds && (exercise.pro || existing[0].target_role_ids !== null))) {
                        throw new Error("Unexpected existing card access: " + uk)
                    }
                    const [result] = await db.execute<import("mysql2/promise").ResultSetHeader>(
                        "UPDATE project_tasks SET title = ?, title_ru = ?, title_en = ?, description = ?, description_ru = ?, description_en = ? WHERE id = ? AND NOT (title <=> ? AND title_ru <=> ? AND title_en <=> ? AND description <=> ? AND description_ru <=> ? AND description_en <=> ?)",
                        [uk, ru, en, description, descriptionRu, descriptionEn, existing[0].id, uk, ru, en, description, descriptionRu, descriptionEn],
                    )
                    updated += result.affectedRows
                    continue
                }
                await db.execute(
                    `INSERT INTO project_tasks (board_id, column_id, title, title_ru, title_en, description, description_ru, description_en, status, target_role_ids)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'todo', ?)`,
                    [boardId, columns[0].id, uk, ru, en, description, descriptionRu, descriptionEn, targetRoleIds],
                )
                inserted++
            }
        }
        const [ci] = await db.execute<ResultSetHeader>(
            "UPDATE project_tasks SET description = ?, description_ru = ?, description_en = ? WHERE board_id = 3 AND title = ? AND NOT (description <=> ? AND description_ru <=> ? AND description_en <=> ?)",
            [...crossStackCiBrief, crossStackCiTitle, ...crossStackCiBrief],
        )
        const [cards] = await db.execute<RowDataPacket[]>(
            "SELECT board_id, target_role_ids, COUNT(*) AS total FROM project_tasks WHERE title LIKE '[C#] UI:%' OR title LIKE '[C#] PRO:%' GROUP BY board_id, target_role_ids ORDER BY board_id, target_role_ids",
        )
        await db.commit()
        console.log(JSON.stringify({ inserted, updated, ciUpdated: ci.affectedRows, cards }))
    } catch (error) {
        await db.rollback()
        throw error
    } finally {
        await db.end()
    }
}

main().catch(error => {
    console.error(error.message)
    process.exitCode = 1
})
