"use client"

import { useState } from "react"
import { Eye, LogOut, Loader2 } from "lucide-react"
import { useLocale } from "next-intl"

export default function ImpersonationBanner({ studentLabel }: { studentLabel: string }) {
    const locale = useLocale()
    const [exiting, setExiting] = useState(false)

    const handleExit = async () => {
        setExiting(true)
        try {
            const response = await fetch("/api/admin/users/impersonate", { method: "DELETE" })
            if (!response.ok) throw new Error("Failed to exit student mode")
            const { adminLocale } = await response.json()
            window.location.href = `/${adminLocale}/admin/users`
        } catch {
            setExiting(false)
        }
    }

    const text = locale === "en"
        ? `Viewing as student: ${studentLabel}`
        : locale === "ru"
        ? `Режим просмотра студента: ${studentLabel}`
        : `Режим перегляду студента: ${studentLabel}`

    const btnText = locale === "en"
        ? "Exit to Admin"
        : locale === "ru"
        ? "Вернуться в админку"
        : "Повернутися в адмінку"

    return (
        <div className="fixed bottom-4 left-4 z-[9999] flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-amber-500 text-slate-950 shadow-2xl border border-amber-300/60 font-bold text-xs">
            <Eye className="w-4 h-4 shrink-0" />
            <span className="max-w-[220px] sm:max-w-xs truncate">{text}</span>
            <button
                onClick={handleExit}
                disabled={exiting}
                className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-slate-950 text-white hover:bg-slate-800 transition-all text-[11px] font-black uppercase tracking-wider shrink-0"
            >
                {exiting ? <Loader2 className="w-3 h-3 animate-spin" /> : <LogOut className="w-3 h-3" />}
                <span>{btnText}</span>
            </button>
        </div>
    )
}
