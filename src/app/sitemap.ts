import type { MetadataRoute } from "next"
import { routing } from "@/i18n/config"
import { alternates, publicPaths } from "@/lib/seo"

export default function sitemap(): MetadataRoute.Sitemap {
    return publicPaths.flatMap(path => routing.locales.map(locale => {
        const { canonical, languages } = alternates(locale, path)
        return { url: canonical, alternates: { languages } }
    }))
}
