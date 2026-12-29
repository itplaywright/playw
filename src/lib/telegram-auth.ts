import { timingSafeEqual } from "node:crypto"

export function validWebhookSecret(req: Request, secret: string) {
    const received = req.headers.get("x-telegram-bot-api-secret-token")
    if (!secret || !received) return false
    const actual = Buffer.from(received)
    const expected = Buffer.from(secret)
    return actual.length === expected.length && timingSafeEqual(actual, expected)
}

export function canApprove(chat: string, sender: string, adminChat?: string, adminUser?: string) {
    // For groups the chat ID identifies the group, never the person approving.
    const approver = adminUser || (adminChat?.startsWith("-") ? undefined : adminChat)
    return Boolean(approver && chat === adminChat && sender === approver)
}
