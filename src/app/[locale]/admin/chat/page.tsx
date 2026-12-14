"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import { MessagesSquare, Send, Loader2, User, Clock, RefreshCw, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { useSearchParams } from "next/navigation"

interface Conversation {
    id: number
    userId: string | null
    guestToken: string | null
    guestName: string | null
    guestContact: string | null
    unreadByAdmin: boolean
    lastMessageAt: string
    userName: string | null
    userEmail: string | null
    lastMessage: string
    lastSenderType: "user" | "admin"
}

interface ChatMessage {
    id: number
    conversationId: number
    senderType: "user" | "admin"
    senderName: string | null
    content: string
    createdAt: string
}

export default function AdminChatPage() {
    const searchParams = useSearchParams()
    const linkedId = Number(searchParams.get("conversationId")) || null
    const [conversations, setConversations] = useState<Conversation[]>([])
    const [selectedId, setSelectedId] = useState<number | null>(linkedId)
    const [messages, setMessages] = useState<ChatMessage[]>([])
    const [reply, setReply] = useState("")
    const [isLoading, setIsLoading] = useState(true)
    const [isSending, setIsSending] = useState(false)
    const endRef = useRef<HTMLDivElement>(null)

    const fetchConversations = useCallback(async () => {
        try {
            const res = await fetch(selectedId ? `/api/admin/chat?conversationId=${selectedId}` : "/api/admin/chat")
            if (res.ok) {
                const data = await res.json()
                setConversations(data)
            }
        } catch (err) {
            console.error(err)
        } finally {
            setIsLoading(false)
        }
    }, [selectedId])

    const fetchMessages = useCallback(async (id: number, signal?: AbortSignal) => {
        try {
            const res = await fetch(`/api/admin/chat/${id}`, { signal })
            if (res.ok) {
                const data = await res.json()
                if (signal?.aborted) return
                setMessages(data.messages || [])
                setConversations(prev =>
                    prev.map(c => (c.id === id ? { ...c, unreadByAdmin: false } : c))
                )
            }
        } catch (err) {
            if (!signal?.aborted) console.error(err)
        }
    }, [])

    useEffect(() => {
        fetchConversations()
        const interval = setInterval(fetchConversations, 10000)
        return () => clearInterval(interval)
    }, [fetchConversations])

    useEffect(() => {
        setSelectedId(linkedId)
    }, [linkedId])

    useEffect(() => {
        setMessages([])
        setReply("")
        if (!selectedId) return
        const controller = new AbortController()
        fetchMessages(selectedId, controller.signal)
        const interval = setInterval(() => fetchMessages(selectedId, controller.signal), 6000)
        return () => {
            controller.abort()
            clearInterval(interval)
        }
    }, [selectedId, fetchMessages])

    useEffect(() => {
        endRef.current?.scrollIntoView({ behavior: "smooth" })
    }, [messages])

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!selectedId || !reply.trim() || isSending) return
        setIsSending(true)
        try {
            const res = await fetch(`/api/admin/chat/${selectedId}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ content: reply.trim() }),
            })
            if (res.ok) {
                const data = await res.json()
                if (data.message) {
                    setMessages(prev => [...prev, data.message])
                }
                setReply("")
                fetchConversations()
            } else {
                toast.error("Не вдалося надіслати відповідь")
            }
        } catch {
            toast.error("Помилка мережі")
        } finally {
            setIsSending(false)
        }
    }

    const selectedConv = conversations.find(c => c.id === selectedId)

    const handleDeleteConversation = async (id: number, e?: React.MouseEvent) => {
        e?.stopPropagation()
        if (!confirm("Видалити цей чат разом з усією історією повідомлень?")) return
        try {
            const res = await fetch(`/api/admin/chat/${id}`, { method: "DELETE" })
            if (res.ok) {
                setConversations(prev => prev.filter(c => c.id !== id))
                if (selectedId === id) {
                    setSelectedId(null)
                    setMessages([])
                }
                toast.success("Чат видалено")
            } else {
                toast.error("Не вдалося видалити чат")
            }
        } catch {
            toast.error("Помилка мережі")
        }
    }

    const handleClearAll = async () => {
        if (!confirm("Видалити ВСІ чати підтримки з бази даних?")) return
        try {
            const res = await fetch("/api/admin/chat", { method: "DELETE" })
            if (res.ok) {
                setConversations([])
                setSelectedId(null)
                setMessages([])
                toast.success("Усі чати очищено")
            } else {
                toast.error("Не вдалося очистити чати")
            }
        } catch {
            toast.error("Помилка мережі")
        }
    }

    return (
        <div className="max-w-6xl mx-auto h-[calc(100vh-7rem)] flex flex-col">
            <div className="flex items-center justify-between mb-4">
                <div>
                    <h1 className="text-2xl font-black tracking-tight flex items-center gap-2.5">
                        <MessagesSquare className="w-6 h-6 text-blue-500" />
                        <span>Чат підтримки</span>
                    </h1>
                    <p className="text-xs text-muted-foreground mt-0.5">
                        Повідомлення від студентів і гостей (також дублюються в Telegram — можна відповідати через Reply).
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    {conversations.length > 0 && (
                        <button
                            onClick={handleClearAll}
                            className="px-3 py-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/20 text-xs font-bold flex items-center gap-1.5 transition-colors"
                        >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Очистити всі</span>
                        </button>
                    )}
                    <button
                        onClick={() => {
                            fetchConversations()
                            if (selectedId) fetchMessages(selectedId)
                        }}
                        className="px-3 py-2 rounded-xl bg-secondary hover:bg-secondary/80 text-xs font-bold flex items-center gap-1.5 transition-colors"
                    >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>Оновити</span>
                    </button>
                </div>
            </div>

            <div className="flex-1 grid grid-cols-1 md:grid-cols-12 gap-4 min-h-0">
                {/* Conversations List */}
                <div className="md:col-span-4 bg-card border border-border rounded-2xl overflow-y-auto p-2 space-y-1">
                    {isLoading ? (
                        <div className="h-40 flex items-center justify-center text-muted-foreground">
                            <Loader2 className="w-5 h-5 animate-spin" />
                        </div>
                    ) : conversations.length === 0 ? (
                        <div className="p-6 text-center text-xs text-muted-foreground">
                            Ще немає звернень у чат.
                        </div>
                    ) : (
                        conversations.map(conv => {
                            const displayName = conv.userName || conv.userEmail || conv.guestName || `Гість #${conv.id}`
                            const subInfo = conv.userEmail || conv.guestContact || "Без контакту"
                            const isSelected = conv.id === selectedId

                            return (
                                <button
                                    key={conv.id}
                                    onClick={() => setSelectedId(conv.id)}
                                    className={`w-full text-left p-3 rounded-xl transition-all border ${
                                        isSelected
                                            ? "bg-blue-600/10 border-blue-500/40"
                                            : "bg-transparent border-transparent hover:bg-secondary/60"
                                    }`}
                                >
                                    <div className="flex items-center justify-between gap-2 mb-1">
                                        <span className="font-bold text-sm truncate flex items-center gap-1.5">
                                            <User className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
                                            <span className="truncate">{displayName}</span>
                                        </span>
                                        {conv.unreadByAdmin && (
                                            <span className="w-2.5 h-2.5 rounded-full bg-blue-500 flex-shrink-0" />
                                        )}
                                    </div>
                                    <p className="text-[11px] text-muted-foreground truncate mb-1">{subInfo}</p>
                                    <div className="flex items-center justify-between gap-2">
                                        <p className="text-xs text-foreground/80 truncate">{conv.lastMessage}</p>
                                        <span className="text-[10px] text-muted-foreground flex-shrink-0 flex items-center gap-0.5">
                                            <Clock className="w-2.5 h-2.5" />
                                            {new Date(conv.lastMessageAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                                        </span>
                                    </div>
                                </button>
                            )
                        })
                    )}
                </div>

                {/* Active Conversation */}
                <div className="md:col-span-8 bg-card border border-border rounded-2xl flex flex-col min-h-0 overflow-hidden">
                    {!selectedConv ? (
                        <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground p-6 text-center">
                            <MessagesSquare className="w-10 h-10 opacity-30 mb-3" />
                            <p className="text-sm font-medium">Оберіть діалог зліва, щоб переглянути історію та відповісти</p>
                        </div>
                    ) : (
                        <>
                            <div className="p-4 border-b border-border bg-secondary/20 flex items-center justify-between">
                                <div>
                                    <h2 className="font-bold text-sm">
                                        {selectedConv.userName || selectedConv.userEmail || selectedConv.guestName || `Гість #${selectedConv.id}`}
                                    </h2>
                                    <p className="text-xs text-muted-foreground">
                                        {selectedConv.userEmail || selectedConv.guestContact || `Чат #${selectedConv.id}`}
                                    </p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="text-[11px] font-mono text-muted-foreground">#{selectedConv.id}</span>
                                    <button
                                        onClick={() => handleDeleteConversation(selectedConv.id)}
                                        className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-500 transition-colors"
                                        title="Видалити чат"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>

                            <div className="flex-1 overflow-y-auto p-4 space-y-3">
                                {messages.map(msg => {
                                    const isAdminMsg = msg.senderType === "admin"
                                    return (
                                        <div
                                            key={msg.id}
                                            className={`flex flex-col ${isAdminMsg ? "items-end" : "items-start"}`}
                                        >
                                            <span className="text-[10px] text-muted-foreground mb-1 px-1">
                                                {isAdminMsg ? (msg.senderName || "Ви") : (msg.senderName || "Користувач")} •{" "}
                                                {new Date(msg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                                            </span>
                                            <div
                                                className={`max-w-[75%] px-4 py-2.5 rounded-2xl text-sm whitespace-pre-wrap ${
                                                    isAdminMsg
                                                        ? "bg-blue-600 text-white rounded-br-sm"
                                                        : "bg-secondary text-foreground rounded-bl-sm"
                                                }`}
                                            >
                                                {msg.content}
                                            </div>
                                        </div>
                                    )
                                })}
                                <div ref={endRef} />
                            </div>

                            <form onSubmit={handleSend} className="p-3 border-t border-border flex items-center gap-2 bg-secondary/10">
                                <input
                                    type="text"
                                    value={reply}
                                    onChange={(e) => setReply(e.target.value)}
                                    placeholder="Написати відповідь..."
                                    className="flex-1 px-4 py-2.5 rounded-xl bg-background border border-border focus:border-blue-500 text-sm outline-none"
                                />
                                <button
                                    type="submit"
                                    disabled={!reply.trim() || isSending}
                                    className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-sm font-bold flex items-center gap-1.5 transition-colors"
                                >
                                    {isSending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                                    <span>Надіслати</span>
                                </button>
                            </form>
                        </>
                    )}
                </div>
            </div>
        </div>
    )
}
