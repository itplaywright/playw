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

const socialLocales = { uk: "uk_UA", en: "en_US", ru: "ru_RU" }

export function publicMetadata(locale: string, path: typeof publicPaths[number], title: string, description: string) {
    const links = alternates(locale, path)
    const image = { url: siteOrigin + "/share.png", width: 1200, height: 630, alt: "Playwright Test Automation — TypeScript, Python, C#" }
    const current = socialLocales[locale as keyof typeof socialLocales] ?? socialLocales.uk
    return {
        title, description, alternates: links,
        openGraph: {
            type: "website" as const, siteName: "IT Playwright", title, description,
            url: links.canonical, locale: current, images: [image],
            alternateLocale: Object.values(socialLocales).filter(value => value !== current),
        },
        twitter: { card: "summary_large_image" as const, title, description, images: [image] },
    }
}

export function websiteSchema(locale: string, description: string) {
    const publisher = siteOrigin + "/#organization"
    return JSON.stringify({
        "@context": "https://schema.org",
        "@graph": [
            { "@type": "Organization", "@id": publisher, name: "IT Playwright", url: siteOrigin },
            { "@type": "WebSite", "@id": siteOrigin + "/#website", name: "IT Playwright",
              url: siteOrigin, inLanguage: routing.locales, publisher: { "@id": publisher } },
            { "@type": "WebPage", url: alternates(locale, "").canonical, inLanguage: locale,
              name: "IT Playwright", description, isPartOf: { "@id": siteOrigin + "/#website" } },
        ],
    }).replace(/</g, "\\u003c")
}
