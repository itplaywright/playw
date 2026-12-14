"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import { usePathname } from "next/navigation"
import { useLocale } from "next-intl"
import { MessageCircle, X, Send, Loader2, Sparkles, CheckCheck } from "lucide-react"
import { toast } from "sonner"

interface ChatMessage {
    id: number
    conversationId: number
    senderType: "user" | "admin"
    senderName: string | null
    content: string
    createdAt: string
}

interface Props {
    user?: {
        id?: string
        name?: string | null
        email?: string | null
        role?: string | null
    } | null
}

function getOrCreateGuestToken(): string {
    if (typeof window === "undefined") return ""
    let token = localStorage.getItem("support_guest_token")
    if (!token) {
        token = "guest_" + Math.random().toString(36).slice(2) + Date.now().toString(36)
        localStorage.setItem("support_guest_token", token)
    }
    return token
}

export default function SupportChatWidget({ user }: Props) {
    const pathname = usePathname() || ""
    const locale = useLocale()

    // Hide on admin panel and inside the full-screen task code editor
    const cleanPath = pathname.replace(/^\/(uk|en|ru)/, "") || "/"
    const isHiddenRoute =
        cleanPath.startsWith("/admin") ||
        /^\/tasks\/\d+/.test(cleanPath)

    const [isOpen, setIsOpen] = useState(false)
    const [messages, setMessages] = useState<ChatMessage[]>([])
    const [unread, setUnread] = useState(false)
    const [input, setInput] = useState("")
    const [guestName, setGuestName] = useState("")
    const [guestContact, setGuestContact] = useState("")
    const [isSending, setIsSending] = useState(false)
    const [isLoading, setIsLoading] = useState(false)
    const [guestToken, setGuestToken] = useState("")

    const messagesEndRef = useRef<HTMLDivElement>(null)
    const notifiedMessage = useRef<number | null>(null)
    const newMessageLabel = locale === "uk" ? "Нове повідомлення від підтримки"
        : locale === "ru" ? "Новое сообщение от поддержки" : "New message from support"
    const openChatLabel = locale === "uk" ? "Відкрити чат" : locale === "ru" ? "Открыть чат" : "Open chat"

    useEffect(() => {
        if (!user?.id) {
            setGuestToken(getOrCreateGuestToken())
        }
    }, [user?.id])

    const fetchMessages = useCallback(async (markRead = false) => {
        if (!user?.id && !guestToken) return
        try {
            const params = new URLSearchParams()
            if (guestToken) params.set("guestToken", guestToken)
            if (markRead) params.set("markRead", "1")

            const res = await fetch(`/api/chat?${params.toString()}`)
            if (!res.ok) return
            const data = await res.json()
            if (Array.isArray(data.messages)) {
                setMessages(data.messages)
            }
            setUnread(Boolean(data.conversation?.unreadByUser && !markRead))
        } catch {
            // silent fail on background poll
        }
    }, [user?.id, guestToken])

    useEffect(() => {
        if (isHiddenRoute || user?.role === "admin") return
        if (!user?.id && !guestToken) return

        setIsLoading(true)
        fetchMessages(isOpen).finally(() => setIsLoading(false))

        const interval = setInterval(() => {
            fetchMessages(isOpen)
        }, isOpen ? 6000 : 25000)

        return () => clearInterval(interval)
    }, [isHiddenRoute, user?.id, user?.role, guestToken, isOpen, fetchMessages])

    useEffect(() => {
        if (!user?.id || user.role === "admin" || isHiddenRoute || isOpen || !unread) return
        const latest = messages.reduce<ChatMessage | null>((latestAdmin, message) =>
            message.senderType === "admin" ? message : latestAdmin, null)
        if (!latest || latest.id === notifiedMessage.current) return
        notifiedMessage.current = latest.id
        toast(newMessageLabel, {
            id: `support-message-${latest.id}`,
            action: { label: openChatLabel, onClick: () => setIsOpen(true) },
        })
    }, [user?.id, user?.role, isHiddenRoute, isOpen, unread, messages, newMessageLabel, openChatLabel])

    useEffect(() => {
        if (isOpen) {
            messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
        }
    }, [messages, isOpen])

    if (isHiddenRoute || user?.role === "admin") {
        return null
    }

    const handleSend = async (textOverride?: string) => {
        const text = (textOverride ?? input).trim()
        if (!text || isSending) return

        setIsSending(true)
        if (!textOverride) setInput("")

        try {
            const res = await fetch("/api/chat", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    content: text,
                    guestToken: guestToken || undefined,
                    guestName: !user?.id ? guestName : undefined,
                    guestContact: !user?.id ? guestContact : undefined,
                }),
            })

            if (res.ok) {
                const data = await res.json()
                if (data.message) {
                    setMessages(prev => [...prev, data.message])
                } else {
                    await fetchMessages(true)
                }
            } else {
                if (!textOverride) setInput(text)
            }
        } catch {
            if (!textOverride) setInput(text)
        } finally {
            setIsSending(false)
        }
    }

    const quickPrompts = locale === "en"
        ? ["Questions about plans", "Corporate B2B access", "Technical question"]
        : locale === "ru"
        ? ["Вопрос по тарифам", "Корпоративный доступ B2B", "Технический вопрос"]
        : ["Питання по тарифах", "Корпоративний доступ B2B", "Технічне питання"]

    const title = locale === "en" ? "Support & Mentor Chat" : locale === "ru" ? "Чат поддержки" : "Чат підтримки"
    const subtitle = locale === "en" ? "Usually replies within 15 min" : locale === "ru" ? "Обычно отвечаем до 15 мин" : "Зазвичай відповідаємо до 15 хв"
    const placeholder = locale === "en" ? "Write a message..." : locale === "ru" ? "Напишите сообщение..." : "Напишіть повідомлення..."

    return (
        <div className="fixed bottom-6 right-6 z-[95] flex flex-col items-end">
            {/* Chat Window */}
            {isOpen && (
                <div className="mb-3 w-[340px] sm:w-[390px] h-[500px] max-h-[78vh] rounded-3xl bg-[#0B1120]/95 backdrop-blur-xl border border-white/15 shadow-2xl shadow-blue-950/50 flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-200">
                    {/* Header */}
                    <div className="p-4 border-b border-white/10 bg-gradient-to-r from-blue-600/20 via-indigo-600/15 to-transparent flex items-center justify-between flex-shrink-0">
                        <div className="flex items-center gap-3">
                            <div className="relative w-9 h-9 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-blue-500/30">
                                <MessageCircle className="w-5 h-5" />
                                <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-400 border-2 border-[#0B1120]" />
                            </div>
                            <div>
                                <h3 className="text-sm font-black text-white leading-tight">{title}</h3>
                                <p className="text-[11px] text-emerald-400 font-medium">{subtitle}</p>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={() => setIsOpen(false)}
                            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
                            aria-label="Close chat"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </div>

                    {/* Messages Area */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-3 scrollbar-thin scrollbar-thumb-white/10">
                        {isLoading && messages.length === 0 ? (
                            <div className="h-full flex items-center justify-center text-slate-400">
                                <Loader2 className="w-5 h-5 animate-spin" />
                            </div>
                        ) : messages.length === 0 ? (
                            <div className="space-y-4 py-2">
                                <div className="p-3.5 rounded-2xl bg-white/[0.04] border border-white/10 text-xs text-slate-300 leading-relaxed">
                                    <div className="flex items-center gap-1.5 text-blue-400 font-bold mb-1">
                                        <Sparkles className="w-3.5 h-3.5" />
                                        <span>{locale === "en" ? "Hi! How can we help?" : locale === "ru" ? "Привет! Чем можем помочь?" : "Вітаємо! Чим можемо допомогти?"}</span>
                                    </div>
                                    <p>
                                        {locale === "en"
                                            ? "Ask any question about courses, pricing, or B2B team onboarding — our team will reply right here."
                                            : locale === "ru"
                                            ? "Задайте любой вопрос по обучению, тарифам или корпоративному доступу — мы ответим прямо здесь."
                                            : "Поставте будь-яке запитання щодо навчання, тарифів або корпоративного доступу — ми відповімо прямо тут."}
                                    </p>
                                </div>

                                {!user?.id && (
                                    <div className="space-y-2 p-3 rounded-2xl bg-white/[0.03] border border-white/10">
                                        <input
                                            type="text"
                                            value={guestName}
                                            onChange={(e) => setGuestName(e.target.value)}
                                            placeholder={locale === "en" ? "Your name (optional)" : locale === "ru" ? "Ваше имя (необязательно)" : "Ваше ім'я (необов'язково)"}
                                            className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 focus:border-blue-500 text-xs text-white placeholder-slate-500 outline-none"
                                        />
                                        <input
                                            type="text"
                                            value={guestContact}
                                            onChange={(e) => setGuestContact(e.target.value)}
                                            placeholder={locale === "en" ? "Email or @telegram (optional)" : locale === "ru" ? "Email или @telegram (необязательно)" : "Email або @telegram (необов'язково)"}
                                            className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 focus:border-blue-500 text-xs text-white placeholder-slate-500 outline-none"
                                        />
                                    </div>
                                )}

                                <div className="flex flex-wrap gap-1.5">
                                    {quickPrompts.map((prompt) => (
                                        <button
                                            key={prompt}
                                            type="button"
                                            onClick={() => handleSend(prompt)}
                                            className="px-3 py-1.5 rounded-xl bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/25 text-blue-300 text-[11px] font-semibold transition-all text-left"
                                        >
                                            {prompt}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        ) : (
                            messages.map((msg) => {
                                const isUserMsg = msg.senderType === "user"
                                return (
                                    <div
                                        key={msg.id}
                                        className={`flex flex-col ${isUserMsg ? "items-end" : "items-start"}`}
                                    >
                                        {!isUserMsg && (
                                            <span className="text-[10px] font-bold text-emerald-400 mb-1 px-1">
                                                {msg.senderName || "Ментор / Підтримка"}
                                            </span>
                                        )}
                                        <div
                                            className={`max-w-[82%] px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed whitespace-pre-wrap ${
                                                isUserMsg
                                                    ? "bg-gradient-to-br from-blue-600 to-indigo-600 text-white rounded-br-sm shadow-md shadow-blue-600/20"
                                                    : "bg-white/[0.08] border border-white/10 text-slate-100 rounded-bl-sm"
                                            }`}
                                        >
                                            {msg.content}
                                        </div>
                                        <div className="flex items-center gap-1 mt-1 px-1 text-[9px] text-slate-500">
                                            <span>
                                                {new Date(msg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                                            </span>
                                            {isUserMsg && <CheckCheck className="w-3 h-3 text-blue-400" />}
                                        </div>
                                    </div>
                                )
                            })
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Input Area */}
                    <form
                        onSubmit={(e) => {
                            e.preventDefault()
                            handleSend()
                        }}
                        className="p-3 border-t border-white/10 bg-white/[0.02] flex items-center gap-2 flex-shrink-0"
                    >
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder={placeholder}
                            className="flex-1 px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 focus:border-blue-500/60 text-xs text-white placeholder-slate-500 outline-none transition-all"
                        />
                        <button
                            type="submit"
                            disabled={!input.trim() || isSending}
                            className="p-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:hover:bg-blue-600 text-white transition-all shadow-md shadow-blue-600/25 flex items-center justify-center"
                            aria-label="Send message"
                        >
                            {isSending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                        </button>
                    </form>
                </div>
            )}

            {/* Floating Toggle Button */}
            <button
                type="button"
                onClick={() => {
                    const nextOpen = !isOpen
                    setIsOpen(nextOpen)
                    if (nextOpen) {
                        setUnread(false)
                        fetchMessages(true)
                    }
                }}
                aria-label={unread && !isOpen ? `${title}. ${newMessageLabel}` : title}
                className="group relative w-14 h-14 rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-2xl shadow-blue-600/40 border border-white/20 flex items-center justify-center transition-all duration-300 hover:scale-105 active:scale-95"
            >
                {isOpen ? (
                    <X className="w-6 h-6 transition-transform duration-200" />
                ) : (
                    <MessageCircle className="w-6 h-6 transition-transform duration-200 group-hover:scale-110" />
                )}

                {unread && !isOpen && (
                    <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                        <span className="relative inline-flex rounded-full h-4 w-4 bg-emerald-500 border-2 border-[#020617]" />
                    </span>
                )}
            </button>
        </div>
    )
}
