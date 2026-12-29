// Keep the credentials flows aligned without changing existing password hashes.
export function normalizedEmail(value: unknown) {
    if (typeof value !== "string") return null
    const email = value.trim().toLowerCase()
    return email.length <= 255 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : null
}

export function validNewPassword(value: unknown): value is string {
    return typeof value === "string" && value.length >= 6 && new TextEncoder().encode(value).length <= 72
}

export function resetLocale(value: unknown) {
    return value === "en" || value === "ru" || value === "uk" ? value : "uk"
}
