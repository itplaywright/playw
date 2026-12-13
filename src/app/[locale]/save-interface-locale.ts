"use server"

import { hasLocale } from "next-intl"
import { and, eq, isNull, or } from "drizzle-orm"
import { auth } from "@/lib/auth"
import { db } from "@/db"
import { users } from "@/db/schema"
import { routing } from "@/i18n/routing"

export async function saveInterfaceLocale(locale: string) {
    if (!hasLocale(routing.locales, locale)) return
    const session = await auth()
    const user = session?.user
    if (!user?.id || ("isImpersonating" in user && user.isImpersonating)) return
    await db.update(users).set({ interfaceLocale: locale }).where(and(
        eq(users.id, user.id),
        or(eq(users.role, "admin"), isNull(users.learningStartedAt), isNull(users.interfaceLocale)),
    ))
}
