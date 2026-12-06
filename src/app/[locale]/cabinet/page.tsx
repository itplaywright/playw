import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import CabinetClient from "@/components/cabinet/CabinetClient"
import { Suspense } from "react"
import { db } from "@/db"
import { payments, products, roles, users } from "@/db/schema"
import { desc, eq } from "drizzle-orm"
import { checkAndExpireSubscription } from "@/lib/subscription"
import { CreditCard, Calendar, CheckCircle2, Clock } from "lucide-react"

export const dynamic = "force-dynamic"

function formatMoney(amount: number, currency: string) {
    const val = amount / 100
    if (currency === "UAH") return `${val.toLocaleString()} ₴`
    if (currency === "USD") return `$${val.toLocaleString()}`
    return `${val.toLocaleString()} ${currency}`
}

function formatDate(d?: Date | string | null) {
    if (!d) return "—"
    return new Date(d).toLocaleDateString("uk-UA", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
    })
}

export default async function UserCabinetPage() {
    const session = await auth()

    if (!session?.user?.id) {
        redirect("/login?callbackUrl=/cabinet")
    }

    await checkAndExpireSubscription(session.user.id)

    const userRow = await db.query.users.findFirst({
        where: eq(users.id, session.user.id),
        columns: {
            dynamicRoleId: true,
            subscriptionExpiresAt: true,
        },
    })

    const currentRole = userRow?.dynamicRoleId
        ? await db.query.roles.findFirst({
              where: eq(roles.id, userRow.dynamicRoleId),
              columns: { name: true },
          })
        : null

    const userPayments = await db
        .select({
            id: payments.id,
            amount: payments.amount,
            currency: payments.currency,
            status: payments.status,
            paymentMethod: payments.paymentMethod,
            paidAt: payments.paidAt,
            expiresAt: payments.expiresAt,
            productTitle: products.title,
        })
        .from(payments)
        .leftJoin(products, eq(payments.productId, products.id))
        .where(eq(payments.userId, session.user.id))
        .orderBy(desc(payments.paidAt))

    return (
        <Suspense fallback={
            <div className="flex items-center justify-center min-h-screen bg-background">
                <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
            </div>
        }>
            <CabinetClient user={session.user} />

            <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-12">
                <div className="rounded-3xl border border-border bg-card p-6 md:p-8 shadow-sm space-y-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                            <h2 className="text-xl font-black text-foreground flex items-center gap-2.5">
                                <CreditCard className="w-5 h-5 text-blue-500" />
                                Фінанси та підписка
                            </h2>
                            <p className="text-sm text-muted-foreground mt-1">
                                Поточний тариф та історія ваших оплат
                            </p>
                        </div>
                        <div className="flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-secondary/50 border border-border">
                            <div>
                                <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                                    Поточний тариф
                                </div>
                                <div className="text-sm font-black text-foreground">
                                    {currentRole?.name || "Demo"}
                                </div>
                            </div>
                            {userRow?.subscriptionExpiresAt && (
                                <div className="pl-3 border-l border-border">
                                    <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                                        Діє до
                                    </div>
                                    <div className="text-sm font-bold text-emerald-500 flex items-center gap-1">
                                        <Calendar className="w-3.5 h-3.5" />
                                        {formatDate(userRow.subscriptionExpiresAt)}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {userPayments.length === 0 ? (
                        <div className="text-sm text-muted-foreground py-6 text-center border border-dashed border-border rounded-2xl">
                            Історія оплат порожня
                        </div>
                    ) : (
                        <div className="overflow-x-auto rounded-2xl border border-border">
                            <table className="w-full text-sm">
                                <thead className="bg-secondary/40 border-b border-border text-[11px] uppercase tracking-wider text-muted-foreground">
                                    <tr>
                                        <th className="text-left px-4 py-3 font-bold">Тариф</th>
                                        <th className="text-left px-4 py-3 font-bold">Сума</th>
                                        <th className="text-left px-4 py-3 font-bold">Дата оплати</th>
                                        <th className="text-left px-4 py-3 font-bold">Діє до</th>
                                        <th className="text-left px-4 py-3 font-bold">Статус</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border">
                                    {userPayments.map(p => {
                                        const isExpired =
                                            p.expiresAt && new Date(p.expiresAt).getTime() <= Date.now()
                                        return (
                                            <tr key={p.id}>
                                                <td className="px-4 py-3 font-semibold text-foreground">
                                                    {p.productTitle || "Підписка"}
                                                </td>
                                                <td className="px-4 py-3 font-bold text-foreground">
                                                    {formatMoney(p.amount, p.currency)}
                                                </td>
                                                <td className="px-4 py-3 text-muted-foreground">
                                                    {formatDate(p.paidAt)}
                                                </td>
                                                <td className="px-4 py-3 text-muted-foreground">
                                                    {p.expiresAt ? formatDate(p.expiresAt) : "Безстроково"}
                                                </td>
                                                <td className="px-4 py-3">
                                                    {isExpired ? (
                                                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/10 text-amber-500">
                                                            <Clock className="w-3 h-3" /> Завершена
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-500">
                                                            <CheckCircle2 className="w-3 h-3" /> Активна
                                                        </span>
                                                    )}
                                                </td>
                                            </tr>
                                        )
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </section>
        </Suspense>
    )
}
