import { desc, eq } from "drizzle-orm"
import { db } from "@/db"
import { supportConversations, users } from "@/db/schema"

export async function getOrCreateSupportConversation(
    userId: string,
    guestDetails: Pick<typeof supportConversations.$inferInsert, "guestToken" | "guestName" | "guestContact"> = {},
) {
    return db.transaction(async (tx) => {
        // Serialize conversation creation for this user across support and student requests.
        const [user] = await tx.select({ id: users.id }).from(users)
            .where(eq(users.id, userId)).for("update")
        if (!user) return null

        const [existing] = await tx.select().from(supportConversations)
            .where(eq(supportConversations.userId, userId))
            .orderBy(desc(supportConversations.lastMessageAt), desc(supportConversations.id))
            .limit(1)
        if (existing) return existing

        const [created] = await tx.insert(supportConversations).values({
            ...guestDetails,
            userId,
            unreadByAdmin: false,
        })
        const [conversation] = await tx.select().from(supportConversations)
            .where(eq(supportConversations.id, created.insertId))
        return conversation ?? null
    })
}
