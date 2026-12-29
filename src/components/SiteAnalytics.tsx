"use client"

import { Analytics } from "@vercel/analytics/next"
import { SpeedInsights } from "@vercel/speed-insights/next"

function sanitize<T extends { url: string }>(event: T) {
    const url = new URL(event.url, window.location.origin)
    if (/\/(admin|verify|reset-password|activate|api)(\/|$)/.test(url.pathname)) return null
    return { ...event, url: url.origin + url.pathname }
}

export default function SiteAnalytics() {
    return <>
        <Analytics beforeSend={sanitize} />
        <SpeedInsights beforeSend={sanitize} />
    </>
}
