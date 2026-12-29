"use client"

import { usePathname } from "next/navigation"
import { useEffect, useLayoutEffect, useState } from "react"

const ga = process.env.NEXT_PUBLIC_GA_ID
const clarity = process.env.NEXT_PUBLIC_CLARITY_ID
const storageKey = ["optional-analytics-v1", ga, clarity].join("-")
const labels = {
    uk: ["Google Analytics вимірює відвідуваність, а Microsoft Clarity записує сеанси на публічних сторінках. Дозволити аналітичні cookie?", "Дозволити", "Відхилити", "Налаштування cookie"],
    en: ["Google Analytics measures visits and Microsoft Clarity records sessions on public pages. Allow analytics cookies?", "Allow", "Decline", "Cookie settings"],
    ru: ["Google Analytics измеряет посещаемость, а Microsoft Clarity записывает сеансы на публичных страницах. Разрешить аналитические cookie?", "Разрешить", "Отклонить", "Настройки cookie"],
}

type Tracker = ((...args: unknown[]) => void) & { q?: unknown[][] }
const client = () => window as Window & { dataLayer?: unknown[], clarity?: Tracker }

function load(src: string) {
    const script = document.createElement("script")
    script.async = true
    script.src = src
    document.head.appendChild(script)
}

function gtag(...args: unknown[]) {
    // Google consumes Arguments objects from the queue.
    if (!args.length) return
    // eslint-disable-next-line prefer-rest-params
    client().dataLayer?.push(arguments)
}

let active = false
function start() {
    const w = client()
    if (ga) {
        w.dataLayer ??= []
        gtag("consent", "default", { analytics_storage: "granted", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" })
        gtag("js", new Date())
        gtag("config", ga, { send_page_view: false, allow_google_signals: false })
        load("https://www.googletagmanager.com/gtag/js?id=" + ga)
    }
    if (clarity) {
        const queue: Tracker = (...args) => { (queue.q ??= []).push(args) }
        w.clarity = queue
        queue("consentv2", { analytics_Storage: "granted", ad_Storage: "denied" })
        load("https://www.clarity.ms/tag/" + clarity)
    }
    active = true
}

export default function OptionalAnalytics({ guest }: { guest: boolean }) {
    const path = usePathname()
    const allowed = guest && /^\/(uk|en|ru)(\/pricing|\/legal\/(privacy|terms|policies))?$/.test(path)
    const [choice, setChoice] = useState<string | null>(null)
    const [open, setOpen] = useState(false)
    useEffect(() => {
        const read = () => {
            try { setChoice(localStorage.getItem(storageKey) || "ask") }
            catch { setChoice("ask") }
        }
        const timer = window.setTimeout(read, 0)
        window.addEventListener("storage", read)
        return () => { window.clearTimeout(timer); window.removeEventListener("storage", read) }
    }, [])

    useLayoutEffect(() => {
        if (!ga && !clarity) return
        if (!allowed || choice !== "yes") {
            if (active) {
                client().clarity?.("stop")
                if (ga) Reflect.set(window, "ga-disable-" + ga, true)
                active = false
            }
            return
        }
        if (!active) {
            if (ga) Reflect.set(window, "ga-disable-" + ga, false)
            if (client().clarity) client().clarity?.("start", { projectId: clarity })
            else start()
            active = true
        }
        if (ga) gtag("event", "page_view", { page_location: location.origin + path })
    }, [allowed, path, choice])

    if (!allowed || !choice || (!ga && !clarity)) return null
    const locale = path.split("/")[1] as keyof typeof labels
    const [message, accept, decline, settings] = labels[locale]
    const clarityOnly = {
        uk: "Дозволити Microsoft Clarity використовувати cookie та записувати сеанси на публічних сторінках?",
        ru: "Разрешить Microsoft Clarity использовать cookie и записывать сеансы на публичных страницах?",
        en: "Allow Microsoft Clarity to use cookies and record sessions on public pages?",
    }
    function choose(value: string) {
        try { localStorage.setItem(storageKey, value) } catch { /* session only */ }
        if (value === "no" && active) {
            client().clarity?.("consentv2", { analytics_Storage: "denied", ad_Storage: "denied" })
            if (ga) gtag("consent", "update", { analytics_storage: "denied" })
        }
        setChoice(value)
        setOpen(false)
    }
    if (!open && choice !== "ask") return <button className="block mx-auto p-3 text-xs underline" onClick={() => setOpen(true)}>{settings}</button>
    return <aside aria-label={settings} className="fixed bottom-4 left-4 right-4 z-[100] max-w-md rounded-2xl border border-slate-600 bg-slate-950 p-5 text-sm text-white shadow-xl">
        <p>{ga ? message : clarityOnly[locale]}</p>
        <div className="mt-4 flex gap-3">
            {[accept, decline].map((label, i) => <button key={label} className="flex-1 rounded-lg border border-slate-500 py-2 hover:bg-slate-800" onClick={() => choose(i ? "no" : "yes")}>{label}</button>)}
        </div>
    </aside>
}
