"use server"

import { db } from "@/db"
import { users } from "@/db/schema"
import { and, eq, isNull, or } from "drizzle-orm"
import { auth } from "@/lib/auth"
import { revalidatePath } from "next/cache"

export async function completeOnboarding(programmingLanguage: string) {
    const session = await auth()
    
    if (!session?.user?.id) {
        throw new Error("Unauthorized")
    }

    if (!["typescript", "python", "csharp"].includes(programmingLanguage)) {
        throw new Error("Invalid programming language")
    }

    const [result] = await db.update(users)
        .set({ 
            onboardingCompleted: true,
            programmingLanguage: programmingLanguage
        })
        .where(and(
            eq(users.id, session.user.id),
            or(
                eq(users.programmingLanguage, programmingLanguage),
                and(isNull(users.programmingLanguage), isNull(users.learningStartedAt))
            )
        ))

    if (result.affectedRows === 0) {
        const user = await db.query.users.findFirst({
            where: eq(users.id, session.user.id),
            columns: { programmingLanguage: true },
        })
        if (user?.programmingLanguage !== programmingLanguage) return "locked"
    }

    revalidatePath("/")
    revalidatePath("/dashboard")
    revalidatePath("/setup")
    return "saved"
}
