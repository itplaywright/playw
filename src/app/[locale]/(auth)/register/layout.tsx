import { alternates } from "@/lib/seo"
import { getTranslations } from "next-intl/server"

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
    const { locale } = await params
    const t = await getTranslations({ locale, namespace: "Auth" })
    return {
        title: t("registerTitle") + " | Playwright Platform",
        description: t("registerSubtitle"),
        alternates: alternates(locale, "/register"),
        robots: { index: false, follow: true },
    }
}

export default function Layout({ children }: { children: React.ReactNode }) {
    return children
}
