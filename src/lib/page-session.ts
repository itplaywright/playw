import { cache } from "react"
import { eq } from "drizzle-orm"
import { db } from "@/db"
import { users } from "@/db/schema"
import { auth } from "@/lib/auth"

// React shares these promises only within the current server render.
export const getPageSession = cache(() => auth())
export const getLearner = cache((id: string) => db.query.users.findFirst({
    where: eq(users.id, id),
    columns: {
        role: true, learningStartedAt: true, interfaceLocale: true, dynamicRoleId: true,
        programmingLanguage: true, createdAt: true, firstName: true, telegramChatId: true,
    },
}))
