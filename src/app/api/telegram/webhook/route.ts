import { db } from "@/db"
import { users, supportConversations, supportMessages } from "@/db/schema"
import { NextResponse } from "next/server"
import { eq } from "drizzle-orm"

export async function POST(req: Request) {
    try {
        const payload = await req.json()
        
        // Telegram typically sends updates in the "message" object
        if (payload.message && payload.message.text && payload.message.chat?.id) {
            const text: string = payload.message.text
            const chatId: string = payload.message.chat.id.toString()

            // Handle admin reply to support chat message in Telegram
            const adminChatId = process.env.TELEGRAM_ADMIN_CHAT_ID
            if (adminChatId && chatId === adminChatId && payload.message.reply_to_message) {
                const replyMsg = payload.message.reply_to_message
                let convId: number | null = null

                if (replyMsg.message_id) {
                    const [matchedMsg] = await db.select()
                        .from(supportMessages)
                        .where(eq(supportMessages.telegramMessageId, replyMsg.message_id))
                        .limit(1)
                    if (matchedMsg) {
                        convId = matchedMsg.conversationId
                    }
                }

                if (!convId && typeof replyMsg.text === "string") {
                    const m = replyMsg.text.match(/#chat_(\d+)/)
                    if (m) convId = parseInt(m[1])
                }

                if (convId) {
                    await db.insert(supportMessages).values({
                        conversationId: convId,
                        senderType: "admin",
                        senderName: "Ментор / Підтримка",
                        content: text.trim(),
                    })
                    await db.update(supportConversations)
                        .set({
                            unreadByUser: true,
                            unreadByAdmin: false,
                            lastMessageAt: new Date(),
                        })
                        .where(eq(supportConversations.id, convId))

                    if (process.env.TELEGRAM_BOT_TOKEN) {
                        await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({
                                chat_id: chatId,
                                text: `✅ Відповідь надіслано у чат #${convId}`
                            })
                        }).catch(() => {})
                    }
                    return NextResponse.json({ ok: true })
                }
            }
            
            // Expected format: "/start userId"
            if (text.startsWith("/start ")) {
                const userId = text.split(" ")[1]
                
                if (userId) {
                    // Update user's telegramChatId
                    await db.update(users)
                        .set({ telegramChatId: chatId })
                        .where(eq(users.id, userId))
                    
                    // Send confirmation message back to the user
                    const botToken = process.env.TELEGRAM_BOT_TOKEN
                    if (botToken) {
                        try {
                            await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
                                method: "POST",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({
                                    chat_id: chatId,
                                    text: "✅ Ваш акаунт успішно прив'язано! Тепер ви будете отримувати тут сповіщення від ментора."
                                })
                            })
                        } catch (e) {
                            console.error("Failed to send welcome msg via Telegram:", e)
                        }
                    }
                }
            }
        }
        
        // Always return 200 OK to Telegram so it doesn't retry
        return NextResponse.json({ ok: true })
    } catch (error) {
        console.error("Telegram webhook error:", error)
        return NextResponse.json({ ok: false, error: "Internal server error" }, { status: 500 })
    }
}
