import { track } from "@vercel/analytics/server"

export async function trackConversion(event: "sign_up" | "purchase", data: Record<string, string | number>) {
    if (process.env.VERCEL_ENV !== "production") return
    try {
        await track(event, data)
    } catch {
        console.warn("Analytics event failed", event)
    }
}
