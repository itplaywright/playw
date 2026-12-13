import { createConnection, type ResultSetHeader, type RowDataPacket } from "mysql2/promise"

async function main() {
    if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required")
    const connection = await createConnection(process.env.DATABASE_URL)
    try {
        const [columns] = await connection.execute<RowDataPacket[]>(
            "SELECT COLUMN_NAME FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'user' AND COLUMN_NAME = 'learning_started_at'",
        )
        if (!columns.length) {
            await connection.query("ALTER TABLE `user` ADD COLUMN learning_started_at TIMESTAMP NULL DEFAULT NULL")
        }
        const [result] = await connection.execute<ResultSetHeader>(`
            UPDATE \`user\` u
            JOIN (
                SELECT activity.user_id, MIN(activity.created_at) AS started_at
                FROM (
                    SELECT r.user_id, r.created_at FROM results r JOIN tasks t ON t.id = r.task_id WHERE t.track_id IS NOT NULL
                    UNION ALL
                    SELECT s.user_id, s.created_at FROM task_submissions s JOIN tasks t ON t.id = s.task_id WHERE t.track_id IS NOT NULL
                ) activity
                GROUP BY activity.user_id
            ) earliest ON earliest.user_id = u.id
            SET u.learning_started_at = COALESCE(earliest.started_at, CURRENT_TIMESTAMP)
            WHERE u.learning_started_at IS NULL AND (u.role <> 'admin' OR u.role IS NULL)
        `)
        console.log(JSON.stringify({ restoredLocksFromExistingProgress: result.affectedRows }))
    } finally {
        await connection.end()
    }
}

main().catch(error => {
    console.error(error.message)
    process.exitCode = 1
})
