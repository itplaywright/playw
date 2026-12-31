import { validWebhookSecret, canApprove, telegramApprovalKey, isDuplicateKey } from "@/lib/telegram-auth"
import { trackConversion } from "@/lib/track-conversion"
import { db } from "@/db"
import { users, products, payments, supportConversations, supportMessages } from "@/db/schema"
import { NextResponse } from "next/server"
import { eq, sql } from "drizzle-orm"

async function linkTelegram(userId: string, chatId: string) {
    // MySQL evaluates assignments left to right. Check the previous chat before replacing it.
    await db.update(users).set({
        notifyLearningReminders: sql`if(nullif(${users.telegramChatId}, '') is null, true, ${users.notifyLearningReminders})`,
        telegramChatId: chatId,
    }).where(eq(users.id, userId))
}

async function sendTelegram(botToken: string, method: string, body: Record<string, unknown>) {
    return fetch(`https://api.telegram.org/bot${botToken}/${method}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
    }).catch(() => null)
}

export async function POST(req: Request) {
    const secret = process.env.TELEGRAM_WEBHOOK_SECRET
    if (!secret) return new NextResponse(null, { status: 503 })
    if (!validWebhookSecret(req, secret)) return new NextResponse(null, { status: 403 })
    try {
        const payload = await req.json()
        const botToken = process.env.TELEGRAM_BOT_TOKEN
        const adminChatId = process.env.TELEGRAM_ADMIN_CHAT_ID

        // Handle inline button callbacks (e.g. admin approving a purchase)
        if (payload.callback_query) {
            const cq = payload.callback_query
            const data: string = cq.data || ""
            const cqChatId: string = cq.message?.chat?.id?.toString() || ""

            if (data.startsWith("approve_buy_") && botToken) {
                if (!canApprove(cqChatId, String(cq.from?.id ?? ""), adminChatId, process.env.TELEGRAM_ADMIN_USER_ID)) {
                    return NextResponse.json({ ok: true })
                }
                const parts = data.replace("approve_buy_", "").split("_")
                const approvalKey = telegramApprovalKey(cqChatId, cq.message?.message_id)
                if (!approvalKey) return NextResponse.json({ ok: true })
                const productId = /^\d+$/.test(parts[0]) ? Number(parts[0]) : NaN
                const userId = parts.slice(1).join("_")

                const product = !isNaN(productId)
                    ? await db.query.products.findFirst({ where: eq(products.id, productId) })
                    : null
                const user = userId
                    ? await db.query.users.findFirst({ where: eq(users.id, userId) })
                    : null

                if (product?.isActive && product.grantedRoleId && user && !user.isBlocked) {
                    const paidAt = new Date()
                    const expiresAt = product.type === "subscription"
                        ? new Date(paidAt.getTime() + (product.durationMonths || 1) * 30 * 24 * 60 * 60 * 1000)
                        : null

                    try {
                        await db.transaction(async (tx) => {
                            // The unique Telegram message key prevents simultaneous clicks and retries
                            // from creating another payment. Grant and payment commit together.
                            await tx.insert(payments).values({
                                userId: user.id,
                                productId: product.id,
                                roleId: product.grantedRoleId,
                                amount: product.price,
                                currency: product.currency,
                                status: "paid",
                                paymentMethod: "telegram",
                                telegramApprovalKey: approvalKey,
                                paidAt,
                                expiresAt,
                            })
                            await tx.update(users).set({
                                dynamicRoleId: product.grantedRoleId,
                                subscriptionExpiresAt: expiresAt,
                            }).where(eq(users.id, user.id))
                        })
                    } catch (error) {
                        if (!isDuplicateKey(error)) throw error
                        await sendTelegram(botToken, "answerCallbackQuery", {
                            callback_query_id: cq.id,
                            text: "Цю оплату вже підтверджено",
                        })
                        return NextResponse.json({ ok: true })
                    }
                    await trackConversion("purchase", { product: product.id, value: product.price / 100, currency: product.currency })

                    await sendTelegram(botToken, "answerCallbackQuery", {
                        callback_query_id: cq.id,
                        text: "✅ Доступ активовано!",
                    })

                    await sendTelegram(botToken, "editMessageText", {
                        chat_id: cqChatId,
                        message_id: cq.message.message_id,
                        text: `${cq.message.text}\n\n✅ Доступ активовано адміністратором!`,
                    })

                    if (user.telegramChatId) {
                        await sendTelegram(botToken, "sendMessage", {
                            chat_id: user.telegramChatId,
                            text: `🎉 Оплату підтверджено!\n\nВам активовано доступ до тарифу «${product.title}». Оновіть сторінку на сайті, щоб користуватися всіма можливостями.`,
                        })
                    }
                } else {
                    await sendTelegram(botToken, "answerCallbackQuery", {
                        callback_query_id: cq.id,
                        text: "❌ Користувача або тариф не знайдено",
                    })
                }
            }
            return NextResponse.json({ ok: true })
        }
        
        // Telegram typically sends updates in the "message" object
        if (payload.message && payload.message.text && payload.message.chat?.id) {
            const text: string = payload.message.text
            const chatId: string = payload.message.chat.id.toString()

            // Handle admin reply to support chat message in Telegram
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
            
            // Handle purchase request: "/start buy_<productId>_<userId>"
            if (text.startsWith("/start buy_")) {
                const raw = text.replace("/start buy_", "").trim()
                const parts = raw.split("_")
                const productId = /^\d+$/.test(parts[0]) ? Number(parts[0]) : NaN
                const userId = parts.slice(1).join("_")

                const product = !isNaN(productId)
                    ? await db.query.products.findFirst({ where: eq(products.id, productId) })
                    : null
                const user = userId
                    ? await db.query.users.findFirst({ where: eq(users.id, userId) })
                    : null

                if (product?.isActive && user && !user.isBlocked) {
                    await linkTelegram(user.id, chatId)
                }

                if (botToken) {
                    if (product?.isActive && user && !user.isBlocked) {
                        const priceText = product.price === 0
                            ? "Безкоштовно"
                            : `${(product.price / 100).toLocaleString()} ${product.currency}`

                        await sendTelegram(botToken, "sendMessage", {
                            chat_id: chatId,
                            text: `🛒 Заявку на тариф «${product.title}» (${priceText}) прийнято!\n\nМенеджер отримав ваш запит і найближчим часом надішле реквізити для оплати. Після оплати доступ буде активовано автоматично.`,
                        })

                        if (adminChatId) {
                            const tgUsername = payload.message.from?.username
                                ? `@${payload.message.from.username}`
                                : `chat_id: ${chatId}`
                            const studentInfo = user
                                ? `${user.firstName || user.name || "Студент"} (${user.email})`
                                : `Невідомий користувач (${userId || "без ID"})`

                            await sendTelegram(botToken, "sendMessage", {
                                chat_id: adminChatId,
                                text: `💳 Нова заявка на оплату!\n\nТариф: ${product.title}\nСума: ${priceText}\nСтудент: ${studentInfo}\nTelegram: ${tgUsername}`,
                                reply_markup: user ? {
                                    inline_keyboard: [[
                                        {
                                            text: "✅ Підтвердити доступ",
                                            callback_data: `approve_buy_${product.id}_${user.id}`,
                                        }
                                    ]]
                                } : undefined,
                            })
                        }
                    } else {
                        await sendTelegram(botToken, "sendMessage", {
                            chat_id: chatId,
                            text: "❌ Тариф не знайдено. Будь ласка, спробуйте обрати тариф на сайті ще раз.",
                        })
                    }
                }
                return NextResponse.json({ ok: true })
            }

            // Expected format: "/start userId"
            if (text.startsWith("/start ")) {
                const userId = text.split(" ")[1]
                
                if (userId) {
                    await linkTelegram(userId, chatId)
                    const account = await db.query.users.findFirst({
                        where: eq(users.id, userId),
                        columns: { interfaceLocale: true, notifyLearningReminders: true, notifyTelegram: true },
                    })
                    if (!account) return NextResponse.json({ ok: true })
                    const enabled = account.notifyLearningReminders && account.notifyTelegram !== false
                    const welcome = account.interfaceLocale === "ru"
                        ? `✅ Telegram подключён. Напоминания об обучении ${enabled ? "включены" : "выключены"}. Изменить настройки можно в личном кабинете.`
                        : account.interfaceLocale === "en"
                        ? `✅ Telegram connected. Learning reminders are ${enabled ? "on" : "off"}. You can change this in your notification settings.`
                        : `✅ Telegram підключено. Нагадування про навчання ${enabled ? "увімкнено" : "вимкнено"}. Змінити налаштування можна в особистому кабінеті.`
                    
                    // Send confirmation message back to the user
                    const botToken = process.env.TELEGRAM_BOT_TOKEN
                    if (botToken) {
                        try {
                            await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
                                method: "POST",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({
                                    chat_id: chatId,
                                    text: welcome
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
