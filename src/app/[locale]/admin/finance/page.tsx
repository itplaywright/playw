import { db } from "@/db"
import { payments, users, products, roles } from "@/db/schema"
import { desc, eq } from "drizzle-orm"
import { expireAllOverdueSubscriptions } from "@/lib/subscription"
import { Wallet, CheckCircle2, Clock, AlertTriangle } from "lucide-react"

export const dynamic = "force-dynamic"

function formatMoney(amount: number, currency: string) {
    const val = amount / 100
    if (currency === "UAH") return `${val.toLocaleString()} ₴`
    if (currency === "USD") return `$${val.toLocaleString()}`
    return `${val.toLocaleString()} ${currency}`
}

function formatDate(d?: Date | string | null) {
    if (!d) return "—"
    return new Date(d).toLocaleString("uk-UA", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    })
}

export default async function AdminFinancePage() {
    await expireAllOverdueSubscriptions()

    const rows = await db
        .select({
            id: payments.id,
            amount: payments.amount,
            currency: payments.currency,
            status: payments.status,
            paymentMethod: payments.paymentMethod,
            paidAt: payments.paidAt,
            expiresAt: payments.expiresAt,
            userName: users.name,
            userFirstName: users.firstName,
            userLastName: users.lastName,
            userEmail: users.email,
            productTitle: products.title,
            roleName: roles.name,
        })
        .from(payments)
        .leftJoin(users, eq(payments.userId, users.id))
        .leftJoin(products, eq(payments.productId, products.id))
        .leftJoin(roles, eq(payments.roleId, roles.id))
        .orderBy(desc(payments.paidAt))

    const now = Date.now()
    const paidRows = rows.filter(r => r.status === "paid")
    const totalUah = paidRows
        .filter(r => r.currency === "UAH")
        .reduce((acc, r) => acc + r.amount, 0)
    const totalUsd = paidRows
        .filter(r => r.currency === "USD")
        .reduce((acc, r) => acc + r.amount, 0)
    const activeSubs = paidRows.filter(
        r => !r.expiresAt || new Date(r.expiresAt).getTime() > now
    ).length
    const expiredSubs = paidRows.filter(
        r => r.expiresAt && new Date(r.expiresAt).getTime() <= now
    ).length

    return (
        <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-black tracking-tight text-foreground flex items-center gap-3">
                        <Wallet className="w-6 h-6 text-emerald-500" />
                        Фінанси та підписки
                    </h1>
                    <p className="text-sm text-muted-foreground mt-1">
                        Історія оплат, суми та контроль терміну дії підписок
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="p-5 rounded-2xl border border-border bg-card">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-2">
                        Дохід (UAH)
                    </div>
                    <div className="text-2xl font-black text-foreground">
                        {(totalUah / 100).toLocaleString()} ₴
                    </div>
                </div>
                <div className="p-5 rounded-2xl border border-border bg-card">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-2">
                        Дохід (USD)
                    </div>
                    <div className="text-2xl font-black text-foreground">
                        ${(totalUsd / 100).toLocaleString()}
                    </div>
                </div>
                <div className="p-5 rounded-2xl border border-border bg-card">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-2 flex items-center justify-between">
                        <span>Активні підписки</span>
                        <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    </div>
                    <div className="text-2xl font-black text-emerald-500">{activeSubs}</div>
                </div>
                <div className="p-5 rounded-2xl border border-border bg-card">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-2 flex items-center justify-between">
                        <span>Завершені</span>
                        <AlertTriangle className="w-4 h-4 text-amber-500" />
                    </div>
                    <div className="text-2xl font-black text-amber-500">{expiredSubs}</div>
                </div>
            </div>

            <div className="rounded-2xl border border-border bg-card overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead className="bg-secondary/40 border-b border-border text-[11px] uppercase tracking-wider text-muted-foreground">
                            <tr>
                                <th className="text-left px-5 py-3.5 font-bold">Користувач</th>
                                <th className="text-left px-5 py-3.5 font-bold">Тариф</th>
                                <th className="text-left px-5 py-3.5 font-bold">Сума</th>
                                <th className="text-left px-5 py-3.5 font-bold">Спосіб</th>
                                <th className="text-left px-5 py-3.5 font-bold">Дата оплати</th>
                                <th className="text-left px-5 py-3.5 font-bold">Діє до</th>
                                <th className="text-left px-5 py-3.5 font-bold">Статус</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {rows.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="px-5 py-12 text-center text-muted-foreground">
                                        Оплат ще немає
                                    </td>
                                </tr>
                            ) : (
                                rows.map(row => {
                                    const fullName =
                                        [row.userFirstName, row.userLastName].filter(Boolean).join(" ") ||
                                        row.userName ||
                                        row.userEmail ||
                                        "—"
                                    const isExpired =
                                        row.expiresAt && new Date(row.expiresAt).getTime() <= now

                                    return (
                                        <tr key={row.id} className="hover:bg-secondary/20 transition-colors">
                                            <td className="px-5 py-3.5">
                                                <div className="font-semibold text-foreground">{fullName}</div>
                                                <div className="text-xs text-muted-foreground">{row.userEmail}</div>
                                            </td>
                                            <td className="px-5 py-3.5 font-medium text-foreground">
                                                {row.productTitle || row.roleName || "—"}
                                            </td>
                                            <td className="px-5 py-3.5 font-bold text-foreground">
                                                {formatMoney(row.amount, row.currency)}
                                            </td>
                                            <td className="px-5 py-3.5 capitalize text-muted-foreground">
                                                {row.paymentMethod}
                                            </td>
                                            <td className="px-5 py-3.5 text-muted-foreground">
                                                {formatDate(row.paidAt)}
                                            </td>
                                            <td className="px-5 py-3.5 text-muted-foreground">
                                                {row.expiresAt ? formatDate(row.expiresAt) : "Безстроково"}
                                            </td>
                                            <td className="px-5 py-3.5">
                                                {isExpired ? (
                                                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-500/10 text-amber-500">
                                                        <Clock className="w-3 h-3" /> Завершена
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-500">
                                                        <CheckCircle2 className="w-3 h-3" /> Активна
                                                    </span>
                                                )}
                                            </td>
                                        </tr>
                                    )
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    )
}
