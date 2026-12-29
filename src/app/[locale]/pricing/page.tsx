import { publicMetadata } from "@/lib/seo"
import { getPageSession, getLearner } from "@/lib/page-session"
import { db } from "@/db"
import { products } from "@/db/schema"
import { eq } from "drizzle-orm"
import PricingClient from "@/components/pricing/PricingClient"
import { getTranslations } from "next-intl/server"

export const dynamic = "force-dynamic"

export async function generateMetadata(props: { params: Promise<{ locale: string }> }) {
    const params = await props.params
    const t = await getTranslations({ locale: params.locale, namespace: "Pricing" })
    return publicMetadata(params.locale, "/pricing", t("choosePlan") + " | Playwright Platform", t("choosePlanSubtitle"))
}

export default async function PricingPage() {
    const [session, activeProducts] = await Promise.all([
        getPageSession(),
        db.select().from(products).where(eq(products.isActive, true)),
    ])
    const userData = session?.user?.id ? await getLearner(session.user.id) : null

    const currentRoleId = userData?.dynamicRoleId ?? null

    return (
        <PricingClient
            products={activeProducts}
            currentRoleId={currentRoleId}
            isAuthenticated={!!session?.user}
            userEmail={session?.user?.email}
        />
    )
}
