"use client"

import { useEffect } from "react"
import { useLocale } from "next-intl"
import { saveInterfaceLocale } from "@/app/[locale]/save-interface-locale"
import { usePathname } from "@/i18n/routing"

export function InterfaceLocaleSync({ lockedLocale }: { lockedLocale?: string }) {
    const locale = useLocale()
    const pathname = usePathname()

    useEffect(() => {
        if (lockedLocale) {
            const englishOnly = document.cookie.split(";").some(cookie => cookie.trim() === "geo_en_only=1")
            if (!englishOnly && locale !== lockedLocale) {
                const { search, hash } = window.location
                window.location.replace(`/${lockedLocale}${pathname === "/" ? "" : pathname}${search}${hash}`)
            }
            return
        }
        void saveInterfaceLocale(locale).catch(console.error)
    }, [locale, lockedLocale, pathname])
    return null
}
