import { routing } from "@/i18n/config"
import { siteOrigin } from "./site-url"

export const publicPaths = ["", "/pricing", "/legal/privacy", "/legal/terms", "/legal/policies"] as const

export function alternates(locale: string, path: typeof publicPaths[number] | "/login" | "/register") {
    const url = (language: string) => siteOrigin + "/" + language + path
    return {
        canonical: url(locale),
        languages: {
            ...Object.fromEntries(routing.locales.map(language => [language, url(language)])),
            "x-default": url(routing.defaultLocale),
        },
    }
}
