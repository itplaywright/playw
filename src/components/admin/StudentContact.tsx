"use client"

import { useEffect, useState } from "react"
import { Send } from "lucide-react"
import { useLocale } from "next-intl"
import { toast } from "sonner"
import { getPathname, useRouter } from "@/i18n/routing"

type Student = { id: string; lastSeenAt?: Date | string | null; isBlocked?: boolean | null }
type Presence = { now: number; activity: Record<string, string> }

function labelsFor(locale: string) {
    return locale === "uk"
        ? { online: "Онлайн", offline: "Офлайн", write: "Написати", error: "Не вдалося відкрити чат", lastSeen: "Остання активність" }
        : locale === "ru"
            ? { online: "Онлайн", offline: "Офлайн", write: "Написать", error: "Не удалось открыть чат", lastSeen: "Последняя активность" }
            : { online: "Online", offline: "Offline", write: "Message", error: "Could not open the chat", lastSeen: "Last active" }
}

export function useAdminPresence(initialPresenceAt = 0): Presence {
    const [presence, setPresence] = useState<Presence>({ now: initialPresenceAt, activity: {} })

    useEffect(() => {
        const controller = new AbortController()
        let pending = false
        let lastRefresh = performance.now()
        async function refreshPresence() {
            if (document.visibilityState !== "visible" || pending) return
            pending = true
            try {
                const res = await fetch("/api/admin/users/presence", { signal: controller.signal, cache: "no-store" })
                if (!res.ok) throw new Error("Presence request failed")
                const { now, activity } = await res.json() as { now: number; activity: { id: string; lastSeenAt: string }[] }
                if (controller.signal.aborted) return
                setPresence(previous => ({
                    now,
                    activity: { ...previous.activity, ...Object.fromEntries(activity.map(row => [row.id, row.lastSeenAt])) },
                }))
            } catch {
                if (!controller.signal.aborted) {
                    const elapsed = performance.now() - lastRefresh
                    setPresence(previous => ({ ...previous, now: previous.now + elapsed }))
                }
            } finally {
                lastRefresh = performance.now()
                pending = false
            }
        }
        void refreshPresence()
        const interval = window.setInterval(refreshPresence, 45_000)
        document.addEventListener("visibilitychange", refreshPresence)
        return () => {
            controller.abort()
            window.clearInterval(interval)
            document.removeEventListener("visibilitychange", refreshPresence)
        }
    }, [])
    return presence
}

export function isStudentOnline(user: Student, presence: Presence) {
    const seen = presence.activity[user.id] || user.lastSeenAt
    return Boolean(seen && presence.now && !user.isBlocked && presence.now - new Date(seen).getTime() < 5 * 60_000)
}

export function StudentPresence({ user, presence }: { user: Student; presence: Presence }) {
    const locale = useLocale()
    const chatLabels = labelsFor(locale)
    if (!presence.now) return null
    const relativeTime = new Intl.RelativeTimeFormat(locale, { numeric: "always", style: "short" })
    const online = isStudentOnline(user, presence)
    const seen = presence.activity[user.id] || user.lastSeenAt
    const minutes = seen && presence.now ? Math.floor((presence.now - new Date(seen).getTime()) / 60_000) : 0
    const recent = minutes >= 1440 ? relativeTime.format(-Math.floor(minutes / 1440), "day")
        : minutes >= 60 ? relativeTime.format(-Math.floor(minutes / 60), "hour")
            : minutes > 0 ? relativeTime.format(-minutes, "minute") : ""
    return (
        <span className={`mt-1.5 flex items-center gap-1.5 text-xs ${online ? "text-emerald-500" : "text-muted-foreground"}`}
            title={!online && seen ? `${chatLabels.lastSeen}: ${new Date(seen).toLocaleString(locale)}` : undefined}>
            <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-current" />
            {online ? chatLabels.online : [chatLabels.offline, recent].filter(Boolean).join(" · ")}
        </span>
    )
}

export function useStudentChat(newTab = false) {
    const locale = useLocale()
    const router = useRouter()
    const labels = labelsFor(locale)
    const [openingChat, setOpeningChat] = useState(false)

    async function open(userId: string) {
        if (openingChat) return
        const chatTab = newTab ? window.open("", "_blank") : null
        if (newTab && !chatTab) {
            toast.error(labels.error)
            return
        }
        if (chatTab) chatTab.opener = null

        setOpeningChat(true)
        try {
            const res = await fetch("/api/admin/chat", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ userId }),
            })
            if (!res.ok) throw new Error("Could not open chat")
            const { id } = await res.json()
            const href = { pathname: "/admin/chat", query: { conversationId: id } }
            if (chatTab) chatTab.location.replace(getPathname({ locale, href }))
            else router.push(href)
        } catch {
            chatTab?.close()
            toast.error(labels.error)
        } finally {
            setOpeningChat(false)
        }
    }

    return { openingChat, open, label: labels.write }
}

export function StudentChatButton({ userId, chat }: { userId: string; chat: ReturnType<typeof useStudentChat> }) {
    return (
        <button type="button" onClick={() => chat.open(userId)} disabled={chat.openingChat}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg p-2 text-xs font-semibold text-blue-500 hover:bg-blue-500/10 disabled:opacity-50">
            <Send aria-hidden="true" className="size-4" />
            {chat.label}
        </button>
    )
}
