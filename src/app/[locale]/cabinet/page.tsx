import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import CabinetClient from "@/components/cabinet/CabinetClient"
import NotificationSettingsCard from "@/components/cabinet/NotificationSettingsCard"
import { Suspense } from "react"
import { checkAndExpireSubscription } from "@/lib/subscription"
import { db } from "@/db"
import { users } from "@/db/schema"
import { eq } from "drizzle-orm"

export const dynamic = "force-dynamic"

export default async function UserCabinetPage() {
    const session = await auth()

    if (!session?.user?.id) {
        redirect("/login?callbackUrl=/cabinet")
    }

    await checkAndExpireSubscription(session.user.id)

    const prefs = await db.query.users.findFirst({
        where: eq(users.id, session.user.id),
        columns: {
            notifyEmail: true,
            notifyTelegram: true,
            telegramChatId: true,
        },
    })

    return (
        <Suspense fallback={
            <div className="flex items-center justify-center min-h-screen bg-background">
                <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
            </div>
        }>
            <CabinetClient
                user={session.user}
                notificationSlot={
                    <NotificationSettingsCard
                        initialEmail={prefs?.notifyEmail ?? true}
                        initialTelegram={prefs?.notifyTelegram ?? true}
                        hasTelegram={Boolean(prefs?.telegramChatId)}
                        userId={session.user.id}
                    />
                }
            />
        </Suspense>
    )
}
