import { and, eq } from "drizzle-orm"
import { drizzle } from "drizzle-orm/mysql2"
import { createConnection } from "mysql2/promise"
import { tasks, tracks } from "../src/db/schema"
import { demoFinalTasks } from "./demo-final-tasks"

async function main() {
    if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required")
    const connection = await createConnection(process.env.DATABASE_URL)
    try {
        const db = drizzle(connection)
        const published = await db.transaction(async tx => {
            const output = []
            for (const { language, task } of demoFinalTasks) {
                const [track] = await tx.select({ id: tracks.id }).from(tracks)
                    .where(and(eq(tracks.courseLanguage, language), eq(tracks.order, 1), eq(tracks.isActive, true))).for("update")
                if (!track) throw new Error("Missing level 1 for " + language)
                const lessons = await tx.select({ id: tasks.id, number: tasks.numbering, order: tasks.order, title: tasks.title, active: tasks.isActive })
                    .from(tasks).where(eq(tasks.trackId, track.id))
                const existing = lessons.filter(row => row.number === task.numbering)
                if (existing.length > 1 || (existing[0] && existing[0].title !== task.title)) {
                    throw new Error("Unexpected task at " + language + "/" + task.numbering)
                }
                const base = lessons.filter(row => row.number !== task.numbering)
                if (base.filter(row => row.active).length !== 38) throw new Error("Unexpected demo level size for " + language)
                const payload = { ...task, order: Math.max(0, ...base.map(row => row.order ?? 0)) + 1, trackId: track.id }
                if (existing[0]) await tx.update(tasks).set(payload).where(eq(tasks.id, existing[0].id))
                else await tx.insert(tasks).values(payload)
                const [saved] = await tx.select({ id: tasks.id }).from(tasks)
                    .where(and(eq(tasks.trackId, track.id), eq(tasks.numbering, task.numbering), eq(tasks.isActive, true)))
                if (!saved) throw new Error("Could not verify published task for " + language)
                output.push({ language, id: saved.id, order: payload.order, number: task.numbering })
            }
            return output
        })
        console.log(JSON.stringify(published))
    } finally {
        await connection.end()
    }
}
main().catch(error => { console.error(error.message); process.exitCode = 1 })
