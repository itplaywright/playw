"use client"

import { useEffect } from "react"
import { useLocale } from "next-intl"
import { saveInterfaceLocale } from "@/app/[locale]/save-interface-locale"

export function InterfaceLocaleSync() {
    const locale = useLocale()
    useEffect(() => {
        void saveInterfaceLocale(locale).catch(console.error)
    }, [locale])
    return null
}
