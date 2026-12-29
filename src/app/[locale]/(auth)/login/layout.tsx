import { alternates } from "@/lib/seo"
import { getTranslations } from "next-intl/server"

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
    const { locale } = await params
    const t = await getTranslations({ locale, namespace: "Auth" })
    return {
        title: t("loginTitle") + " | Playwright Platform",
        description: t("loginSubtitle"),
        alternates: alternates(locale, "/login"),
        robots: { index: false, follow: true },
    }
}

export default function Layout({ children }: { children: React.ReactNode }) {
    return children
}
