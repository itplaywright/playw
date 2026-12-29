import type { MetadataRoute } from "next"
import { routing } from "@/i18n/config"
import { siteOrigin } from "@/lib/site-url"

export default function robots(): MetadataRoute.Robots {
    const privateRoutes = [
        "admin", "ai", "cabinet", "dashboard", "tasks", "checkout", "projects", "onboarding",
        "setup", "activate", "interview", "theory", "forgot-password", "reset-password",
    ]
    const prefixes = ["", ...routing.locales.map(locale => "/" + locale)]
    return {
        rules: {
            userAgent: "*",
            allow: "/",
            disallow: ["/api/", ...prefixes.flatMap(prefix => privateRoutes.map(route => prefix + "/" + route))],
        },
        sitemap: siteOrigin + "/sitemap.xml",
    }
}
