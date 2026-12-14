import { eq } from "drizzle-orm"
import { getLocale } from "next-intl/server"
import { db } from "@/db"
import { users } from "@/db/schema"
import { redirect } from "@/i18n/routing"
import { auth } from "@/lib/auth"
import SetupClient from "./SetupClient"

export default async function SetupPage() {
    const locale = await getLocale()
    const session = await auth()
    const userId = session?.user?.id

    if (!userId) return redirect({ href: "/login", locale })

    const user = await db.query.users.findFirst({
        where: eq(users.id, userId),
        columns: { onboardingCompleted: true, programmingLanguage: true },
    })

    return (
        <SetupClient
            savedLanguage={user?.programmingLanguage ?? null}
            setupComplete={Boolean(user?.onboardingCompleted && user.programmingLanguage)}
        />
    )
}
