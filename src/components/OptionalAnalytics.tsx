"use client"

import { useEffect, useLayoutEffect, useState } from "react"
import { usePathname } from "next/navigation"

const ga = process.env.NEXT_PUBLIC_GA_ID
const clarity = process.env.NEXT_PUBLIC_CLARITY_ID
const storageKey = ["optional-analytics-v2", ga, clarity].join("-")
const sinceKey = storageKey + "-since"


const labels = {
    uk: ["Google Analytics вимірює відвідування, реєстрації, прогрес і покупки, а Microsoft Clarity записує сеанси на публічних сторінках. Дозволити аналітичні cookie?", "Дозволити", "Відхилити", "Налаштування cookie"],
    en: ["Google Analytics measures visits, registrations, learning progress and purchases and Microsoft Clarity records sessions on public pages. Allow analytics cookies?", "Allow", "Decline", "Cookie settings"],
    ru: ["Google Analytics измеряет посещения, регистрации, прогресс и покупки, а Microsoft Clarity записывает сеансы на публичных страницах. Разрешить аналитические cookie?", "Разрешить", "Отклонить", "Настройки cookie"],
}

type Tracker = ((...args: unknown[]) => void) & { q?: unknown[][] }
const client = () => window as Window & { dataLayer?: unknown[], clarity?: Tracker }

function load(src: string, id: string) {
    const script = document.createElement("script")
    script.id = id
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

type Product = { id: number | null, currency: string, value: number }
type Milestones = {
    account: string, course: string, signup: boolean, started: boolean, first: number | null,
    demo: boolean, paid: { transaction: number, product: number | null, amount: number, currency: string }[]
}

function commerce({ id, currency, value }: Product) {
    return { currency, value, items: [{ item_id: String(id ?? "plan"), price: value, quantity: 1 }] }
}

let gaEnabled = false
let clarityActive = false
let checkedOut: Product | null = null
let viewed = ""

function send(name: string, params: Record<string, unknown> = {}) {
    if (!gaEnabled || !ga) return
    const page = location.pathname.replace(/\/tasks\/\d+$/, "/tasks")
    gtag("event", name, { ...params, send_to: ga, page_location: location.origin + page,
        page_title: page === location.pathname && !page.endsWith("/checkout") ? document.title : page, page_referrer: document.referrer ? new URL(document.referrer).origin : "" })
}

function beginCheckout() {
    if (!gaEnabled || !checkedOut || !location.pathname.endsWith("/checkout")) return
    send("begin_checkout", commerce(checkedOut))
}

export function CheckoutAnalytics({ id, currency, value }: Product) {
    useEffect(() => {
        checkedOut = { id, currency, value }
        beginCheckout()
        return () => { checkedOut = null }
    }, [id, currency, value])
    return null
}

export function recordRegistration() {
    send("sign_up", { method: "email" })
}

async function syncProgress(since: number, signal: AbortSignal) {
    const response = await fetch("/api/user/milestones?since=" + since, { signal, cache: "no-store" })
    if (!response.ok) return
    const data: Milestones = await response.json()
    if (signal.aborted || !gaEnabled || localStorage.getItem(storageKey) !== "yes") return
    function once(name: string, params: Record<string, unknown>, suffix = "") {
        const key = [ga, data.account, name, suffix].join(":")
        if (localStorage.getItem(key)) return
        send(name, params)
        localStorage.setItem(key, "1")
    }
    const course = { course: data.course }
    if (data.signup) once("sign_up", { method: "oauth" })
    if (data.started) once("first_task_started", course)
    if (data.first) once("first_task_completed", { ...course, task_id: data.first })
    if (data.demo) once("demo_completed", course, data.course)
    for (const payment of data.paid) {
        const transaction_id = "payment-" + payment.transaction
        once("purchase", { transaction_id, ...commerce({ id: payment.product,
            currency: payment.currency, value: payment.amount / 100 }) }, transaction_id)
    }
}

function configureGA(enabled: boolean, publicPage: boolean) {
    if (!ga || enabled === gaEnabled) return
    gaEnabled = enabled
    if (!enabled) {
        gtag("consent", "update", { analytics_storage: "denied" })
        Reflect.set(window, "ga-disable-" + ga, true)
        viewed = ""
        return
    }
    Reflect.set(window, "ga-disable-" + ga, false)
    if (!document.getElementById("platform-ga")) {
        client().dataLayer ??= []
        gtag("consent", "default", { analytics_storage: "granted", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" })
        gtag("js", new Date())
        gtag("config", ga, { send_page_view: publicPage, allow_google_signals: false, page_location: location.origin + location.pathname })
        load("https://www.googletagmanager.com/gtag/js?id=" + ga, "platform-ga")
    } else gtag("consent", "update", { analytics_storage: "granted" })
    beginCheckout()
}

function configureClarity(enabled: boolean) {
    if (!clarity || enabled === clarityActive) return
    clarityActive = enabled
    const w = client()
    if (!enabled) {
        w.clarity?.("stop")
        return
    }
    if (!w.clarity) {
        const queue: Tracker = (...args) => { (queue.q ??= []).push(args) }
        w.clarity = queue
        load("https://www.clarity.ms/tag/" + clarity, "platform-clarity")
    } else w.clarity("start", { projectId: clarity })
    w.clarity("consentv2", { analytics_Storage: "granted", ad_Storage: "denied" })
}

export default function OptionalAnalytics({ guest, excluded }: { guest: boolean, excluded: boolean }) {
    const path = usePathname()
    const publicPage = /^\/(uk|en|ru)(\/pricing|\/legal\/(privacy|terms|policies))?$/.test(path)
    const eligible = !excluded && (publicPage || /^\/(uk|en|ru)\/(register|login|onboarding|setup|dashboard|cabinet|checkout|tasks\/\d+)$/.test(path))
    const [choice, setChoice] = useState<string | null>(null)
    const [open, setOpen] = useState(false)
    const granted = eligible && choice === "yes"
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
        configureClarity(granted && guest && publicPage)
        configureGA(granted, publicPage)
        if (!granted || path === viewed) return
        viewed = path
        // GA4 handles page views, including history changes, on this property.
        if (path.endsWith("/pricing")) send("view_pricing")
    }, [path, granted, publicPage, guest])

    useEffect(() => {
        if (!ga || !granted || guest) return
        const controller = new AbortController()
        let timer: number | undefined
        const sync = () => {
            if (document.hidden) return
            try {
                const since = Number(localStorage.getItem(sinceKey))
                if (since) void syncProgress(since, controller.signal).catch(() => {})
            } catch { /* Storage unavailable */ }
        }
        // The first task open and page navigation can happen in the same render.
        const schedule = () => {
            window.clearTimeout(timer)
            timer = window.setTimeout(sync, 350)
        }
        schedule()
        window.addEventListener("learning-progress", schedule)
        document.addEventListener("visibilitychange", sync)
        const interval = window.setInterval(sync, path.endsWith("/checkout") ? 30000 : 180000)
        return () => {
            controller.abort()
            window.clearTimeout(timer)
            window.clearInterval(interval)
            window.removeEventListener("learning-progress", schedule)
            document.removeEventListener("visibilitychange", sync)
        }
    }, [guest, granted, path])

    if (!eligible || !choice || (!ga && !clarity)) return null
    const locale = path.split("/")[1] as keyof typeof labels
    const [message, accept, decline, settings] = labels[locale]
    const clarityOnly = {
        uk: "Дозволити Microsoft Clarity використовувати cookie та записувати сеанси на публічних сторінках?",
        ru: "Разрешить Microsoft Clarity использовать cookie и записывать сеансы на публичных страницах?",
        en: "Allow Microsoft Clarity to use cookies and record sessions on public pages?",
    }
    function choose(value: string) {
        try {
            if (value === "yes" && choice !== "yes") localStorage.setItem(sinceKey, String(Math.floor(Date.now() / 1000) * 1000))
            localStorage.setItem(storageKey, value)
        } catch { /* session only */ }
        if (value === "no" && clarityActive) {
            client().clarity?.("consentv2", { analytics_Storage: "denied", ad_Storage: "denied" })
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
