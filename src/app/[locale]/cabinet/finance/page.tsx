import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { db } from "@/db"
import { payments, products, roles, users } from "@/db/schema"
import { desc, eq } from "drizzle-orm"
import { checkAndExpireSubscription } from "@/lib/subscription"
import { CreditCard, Calendar, CheckCircle2, Clock, ArrowLeft } from "lucide-react"
import { Link } from "@/i18n/routing"

import { getLocale } from "next-intl/server"

export const dynamic = "force-dynamic"

function formatMoney(amount: number, currency: string, locale: string) {
    const val = amount / 100
    if (locale === "en" && currency === "UAH") {
        return `$${Math.round(val / 40).toLocaleString()}`
    }
    if (currency === "UAH") return `${val.toLocaleString()} ₴`
    if (currency === "USD") return `$${val.toLocaleString()}`
    return `${val.toLocaleString()} ${currency}`
}

const translations = {
    uk: {
        back: "Назад до кабінету",
        title: "Фінанси та підписка",
        subtitle: "Поточний тариф та історія ваших оплат",
        currentPlan: "Поточний тариф",
        validUntil: "Діє до",
        empty: "Історія оплат порожня",
        colPlan: "Тариф",
        colAmount: "Сума",
        colPaidAt: "Дата оплати",
        colValidUntil: "Діє до",
        colStatus: "Статус",
        subscription: "Підписка",
        lifetime: "Безстроково",
        expired: "Завершена",
        active: "Активна",
    },
    ru: {
        back: "Назад в кабинет",
        title: "Финансы и подписка",
        subtitle: "Текущий тариф и история ваших оплат",
        currentPlan: "Текущий тариф",
        validUntil: "Действует до",
        empty: "История оплат пуста",
        colPlan: "Тариф",
        colAmount: "Сумма",
        colPaidAt: "Дата оплаты",
        colValidUntil: "Действует до",
        colStatus: "Статус",
        subscription: "Подписка",
        lifetime: "Бессрочно",
        expired: "Завершена",
        active: "Активна",
    },
    en: {
        back: "Back to Dashboard",
        title: "Finance & Subscription",
        subtitle: "Current plan and your payment history",
        currentPlan: "Current Plan",
        validUntil: "Valid Until",
        empty: "No payment history yet",
        colPlan: "Plan",
        colAmount: "Amount",
        colPaidAt: "Paid At",
        colValidUntil: "Valid Until",
        colStatus: "Status",
        subscription: "Subscription",
        lifetime: "Lifetime",
        expired: "Expired",
        active: "Active",
    },
}

function translatePlanName(name: string, locale: string) {
    if (locale === "ru") {
        return name.replace(/Підписка/gi, "Подписка").trim()
    }
    if (locale !== "en") return name
    return name
        .replace(/Підписка\s*/gi, "Subscription ")
        .replace(/Подписка\s*/gi, "Subscription ")
        .replace(/Студент/gi, "Student")
        .trim()
}

function formatDate(d?: Date | string | null, locale = "uk") {
    if (!d) return "—"
    const loc = locale === "en" ? "en-US" : locale === "ru" ? "ru-RU" : "uk-UA"
    return new Date(d).toLocaleDateString(loc, {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
    })
}

export default async function UserFinancePage() {
    const session = await auth()
    const locale = await getLocale()
    const t = translations[locale as keyof typeof translations] || translations.uk

    if (!session?.user?.id) {
        redirect("/login?callbackUrl=/cabinet/finance")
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
        <div className="min-h-screen bg-background">
            <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 md:py-12 space-y-6">
                <Link
                    href="/cabinet"
                    className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                >
                    <ArrowLeft className="w-4 h-4" />
                    {t.back}
                </Link>

                <div className="rounded-3xl border border-border bg-card p-6 md:p-8 shadow-sm space-y-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                            <h1 className="text-2xl font-black text-foreground flex items-center gap-2.5">
                                <CreditCard className="w-6 h-6 text-blue-500" />
                                {t.title}
                            </h1>
                            <p className="text-sm text-muted-foreground mt-1">
                                {t.subtitle}
                            </p>
                        </div>
                        <div className="flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-secondary/50 border border-border">
                            <div>
                                <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                                    {t.currentPlan}
                                </div>
                                <div className="text-sm font-black text-foreground">
                                    {translatePlanName(currentRole?.name || "Demo", locale)}
                                </div>
                            </div>
                            {userRow?.subscriptionExpiresAt && (
                                <div className="pl-3 border-l border-border">
                                    <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                                        {t.validUntil}
                                    </div>
                                    <div className="text-sm font-bold text-emerald-500 flex items-center gap-1">
                                        <Calendar className="w-3.5 h-3.5" />
                                        {formatDate(userRow.subscriptionExpiresAt, locale)}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {userPayments.length === 0 ? (
                        <div className="text-sm text-muted-foreground py-8 text-center border border-dashed border-border rounded-2xl">
                            {t.empty}
                        </div>
                    ) : (
                        <div className="overflow-x-auto rounded-2xl border border-border">
                            <table className="w-full text-sm">
                                <thead className="bg-secondary/40 border-b border-border text-[11px] uppercase tracking-wider text-muted-foreground">
                                    <tr>
                                        <th className="text-left px-4 py-3 font-bold">{t.colPlan}</th>
                                        <th className="text-left px-4 py-3 font-bold">{t.colAmount}</th>
                                        <th className="text-left px-4 py-3 font-bold">{t.colPaidAt}</th>
                                        <th className="text-left px-4 py-3 font-bold">{t.colValidUntil}</th>
                                        <th className="text-left px-4 py-3 font-bold">{t.colStatus}</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border">
                                    {userPayments.map(p => {
                                        const isExpired =
                                            p.expiresAt && new Date(p.expiresAt).getTime() <= Date.now()
                                        return (
                                            <tr key={p.id}>
                                                <td className="px-4 py-3 font-semibold text-foreground">
                                                    {translatePlanName(p.productTitle || t.subscription, locale)}
                                                </td>
                                                <td className="px-4 py-3 font-bold text-foreground">
                                                    {formatMoney(p.amount, p.currency, locale)}
                                                </td>
                                                <td className="px-4 py-3 text-muted-foreground">
                                                    {formatDate(p.paidAt, locale)}
                                                </td>
                                                <td className="px-4 py-3 text-muted-foreground">
                                                    {p.expiresAt ? formatDate(p.expiresAt, locale) : t.lifetime}
                                                </td>
                                                <td className="px-4 py-3">
                                                    {isExpired ? (
                                                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/10 text-amber-500">
                                                            <Clock className="w-3 h-3" /> {t.expired}
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-500">
                                                            <CheckCircle2 className="w-3 h-3" /> {t.active}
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
            </div>
        </div>
    )
}
