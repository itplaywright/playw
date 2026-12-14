import { NextRequest, NextResponse } from "next/server"
import { hasLocale } from "next-intl"
import { getPathname, routing } from "@/i18n/routing"
import { auth } from "@/lib/auth"

export async function GET(request: NextRequest) {
    const requested = request.nextUrl.searchParams.get("locale")
    const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale
    const session = await auth()
    const href = !session?.user?.id ? "/login"
        : session.user.onboardingCompleted ? "/dashboard" : "/setup"

    return NextResponse.redirect(new URL(getPathname({ locale, href }), request.url), {
        headers: { "Cache-Control": "private, no-store" },
    })
}
