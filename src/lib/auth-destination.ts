export function productNumber(raw: unknown) {
    if (typeof raw !== "string" || !/^[1-9]\d{0,9}$/.test(raw)) return null
    const id = Number(raw)
    return id <= 2147483647 ? id : null
}

export function checkoutPath(locale: string, id: number) {
    return `/${locale}/checkout?productId=${id}`
}

// Only routes used by the app can become post-authentication destinations.
export function authDestination(raw: string | null, locale: string) {
    if (!raw) return undefined
    const path = raw.replace(/^\/(uk|en|ru)\//, "/")
    const checkout = /^\/checkout\?productId=(\d+)$/.exec(path)
    const id = productNumber(checkout?.[1])
    if (id) return checkoutPath(locale, id)
    if (["/pricing", "/dashboard", "/cabinet", "/cabinet/finance", "/setup"].includes(path)) {
        return "/" + locale + path
    }
}

export function authLink(path: "/login" | "/register", destination?: string) {
    return destination ? path + "?callbackUrl=" + encodeURIComponent(destination) : path
}
