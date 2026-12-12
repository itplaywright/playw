"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import { useLocale } from "next-intl"
import { ArrowLeft, Check, Lock, RotateCcw, Sparkles, Trophy, X } from "lucide-react"
import { Link } from "@/i18n/routing"
import type { missionsFor } from "./missions"

type Props = {
    missions: ReturnType<typeof missionsFor>
    titles: string[]
    stack: string
    storageKey: string
    children: ReactNode
}

export default function Lab({ missions, titles, stack, storageKey, children }: Props) {
    const locale = useLocale()
    const t = (ru: string, uk: string, en: string) => locale === "ru" ? ru : locale === "uk" ? uk : en
    const [guide, setGuide] = useState(false)
    const [index, setIndex] = useState(0)
    const [answers, setAnswers] = useState<boolean[]>([])
    const [best, setBest] = useState<Record<number, number>>({})
    const [round, setRound] = useState(0)
    const [saved, setSaved] = useState(true)
    const panel = useRef<HTMLElement>(null)
    const m = missions[index]
    const complete = answers.length === 2
    const completed = missions.filter((_, i) => best[i] === 2).length
    const xp = missions.reduce((sum, _, i) => sum + (best[i] ?? 0) * 50, 0)
    const demo = missions.length < titles.length
    useEffect(() => {
        try {
            const data = JSON.parse(localStorage.getItem(storageKey) || "{}")
            const scores: Record<number, number> = {}
            titles.forEach((_, i) => {
                if ([0, 1, 2].includes(data?.[i])) scores[i] = data[i]
            })
            setBest(scores)
            const first = missions.findIndex((_, i) => scores[i] !== 2)
            setIndex(first < 0 ? 0 : first)
        } catch { setSaved(false) }
    }, [storageKey, titles, missions])

    function start(i: number) {
        if (panel.current && panel.current.getBoundingClientRect().top < 0) {
            panel.current.scrollIntoView({ block: "start" })
        }
        setAnswers([])
        setIndex(i)
        setRound(n => n + 1)
    }

    function choose(correct: boolean) {
        const result = [...answers, correct]
        setAnswers(result)
        if (result.length !== 2) return
        const score = result.filter(Boolean).length
        const next = { ...best, [index]: Math.max(best[index] ?? 0, score) }
        setBest(next)
        try { localStorage.setItem(storageKey, JSON.stringify(next)) } catch { setSaved(false) }
    }

    function options(step: number, good: string, bad: string) {
        const order = [true, false]
        if ((index * 7 + step * 3 + round) % 11 < 5) order.reverse()
        return (
            <div className="mt-3 grid gap-2">
                {order.map((correct, i) => {
                    const picked = answers[step] === correct
                    const reveal = complete && correct
                    return (
                        <button key={i} disabled={step !== answers.length} onClick={() => choose(correct)}
                            aria-pressed={picked}
                            className={`flex items-start gap-3 rounded-xl border p-3 text-left text-sm leading-6 transition-colors [overflow-wrap:anywhere] ${reveal
                                ? "border-emerald-500/60 bg-emerald-500/10"
                                : picked ? complete ? "border-red-500/50 bg-red-500/10" : "border-violet-500 bg-violet-500/10"
                                : "border-border enabled:hover:border-violet-500 enabled:hover:bg-violet-500/5"}`}>
                            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-muted font-mono text-xs">
                                {reveal ? <Check size={16} /> : picked && complete ? <X size={16} /> : i ? "B" : "A"}
                            </span>
                            {correct ? good : bad}
                        </button>
                    )
                })}
            </div>
        )
    }

    const retry = t("Ещё раз", "Ще раз", "Try again")
    const plans = <Link href="/pricing" className="block rounded-xl bg-violet-600 px-4 py-3 text-center text-sm font-bold text-white hover:bg-violet-700">
        {t("Все миссии", "Усі місії", "All missions")} · Base, Pro, B2B →
    </Link>
    return (
        <div className="mx-auto max-w-6xl px-4 py-7 sm:px-8">
            <Link href="/dashboard" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
                <ArrowLeft size={16} />{t("К курсу", "До курсу", "Back to course")}
            </Link>
            <header className="my-5 flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="flex items-center gap-3 text-3xl font-bold tracking-tight"><Sparkles className="text-violet-500" />AI QA Lab</h1>
                    <p className="mt-2 text-sm text-muted-foreground">{stack}</p>
                </div>
                <div className="flex rounded-xl bg-muted p-1 text-sm font-semibold">
                    {[t("Миссии", "Місії", "Missions"), t("Справочник", "Довідник", "Prompt guide")].map((label, i) =>
                        <button key={label} aria-pressed={guide === Boolean(i)} onClick={() => setGuide(Boolean(i))}
                            className={`rounded-lg px-4 py-2 ${guide === Boolean(i) ? "bg-background shadow-sm" : "text-muted-foreground"}`}>{label}</button>)}
                </div>
            </header>
            <div hidden={!guide}>{children}</div>
            <div hidden={guide}>
                <div className="grid items-start gap-5 lg:grid-cols-[18rem_1fr]">
                    <aside className="rounded-2xl border border-border bg-card p-4">
                        <div className="flex items-center justify-between text-sm font-bold">
                            <span className="flex items-center gap-2"><Trophy size={16} className="text-amber-500" />{xp} XP</span>
                            {completed} / {missions.length}
                        </div>
                        <div className="my-3 h-1.5 overflow-hidden rounded-full bg-muted"><div className="h-full bg-violet-500" style={{width: completed / missions.length * 100 + "%"}} /></div>
                        <select aria-label={t("Миссия", "Місія", "Mission")} value={index} onChange={e => start(Number(e.target.value))}
                            className="w-full rounded-lg border bg-background p-2 text-sm lg:hidden">
                            {titles.map((title, i) => <option key={title} value={i} disabled={i >= missions.length}>{i+1}. {title} {i >= missions.length ? "🔒" : best[i] === 2 ? "✓" : ""}</option>)}
                        </select>
                        <nav className="hidden max-h-[53vh] overflow-y-auto lg:block">
                            {titles.map((title, i) => <button key={title} disabled={i >= missions.length} onClick={() => start(i)}
                                aria-current={index === i ? "step" : undefined}
                                className={`flex w-full items-center gap-2 rounded-lg p-2.5 text-left text-sm disabled:opacity-50 ${i === index ? "bg-violet-500/10 font-semibold text-violet-700 dark:text-violet-300" : "enabled:hover:bg-muted"}`}>
                                <span className="w-5 shrink-0 font-mono text-xs">{i >= missions.length ? <Lock size={13} /> : best[i] === 2 ? <Check className="text-emerald-500" size={15} /> : String(i+1).padStart(2,"0")}</span>
                                {title}
                            </button>)}
                        </nav>
                        <p className="mt-3 text-xs leading-5 text-muted-foreground">{saved ? t("Лучший результат в этом браузере", "Найкращий результат у цьому браузері", "Best scores in this browser") : t("Прогресс только на время сеанса", "Прогрес лише на час сеансу", "Session progress only")}</p>
                        {demo && <div className="mt-3">{plans}</div>}
                    </aside>
                    <section ref={panel} className="min-w-0 scroll-mt-20 rounded-2xl border border-border bg-card p-5 sm:p-7">
                        <div className="flex justify-between text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-violet-400">
                            <span>QA-{String(index+1).padStart(2,"0")} · {t("Симуляция", "Симуляція", "Simulation")}</span>
                            <span>100 XP</span>
                        </div>
                        <h2 className="mt-2 text-2xl font-bold">{m.title}</h2>
                        <p className="mt-4 text-sm leading-6"><strong>Alex · QA Lead</strong><br />{m.brief}</p>
                        <pre className="my-4 whitespace-pre-wrap break-words rounded-xl bg-slate-950 p-4 text-sm leading-6 text-cyan-200">{m.evidence}</pre>
                        <h3 className="font-bold">1. {t("Выбери запрос к AI", "Обери запит до AI", "Choose a prompt")}</h3>
                        {options(0, m.ask, m.trap)}
                        <div aria-live="polite">
                            {answers.length > 0 && <>
                                <p className="mt-5 text-sm font-semibold">{answers[0]
                                    ? t("Запрос попал в цель. Вот данные для проверки.", "Запит влучний. Ось дані для перевірки.", "Good focus. Here is the evidence to check.")
                                    : t("Alex уточнил запрос и нашёл дополнительные данные.", "Alex уточнив запит і знайшов додаткові дані.", "Alex refined the prompt and found more evidence.")}</p>
                                <pre className="my-3 whitespace-pre-wrap break-words rounded-xl bg-slate-950 p-4 text-sm leading-6 text-amber-200">{m.reveal}</pre>
                                <h3 className="mt-5 font-bold">2. {t("Твоё решение", "Твоє рішення", "Your decision")}</h3>
                                {options(1, m.fix, m.wrong)}
                            </>}
                            {complete && <div className="mt-5 space-y-3 rounded-xl bg-muted/60 p-4">
                                <h3 className="font-bold">{completed === missions.length ? t("Все доступные миссии пройдены", "Усі доступні місії пройдено", "All available missions mastered") : t("Разбор", "Розбір", "Debrief")} · {answers.filter(Boolean).length}/2</h3>
                                {!answers[0] && <p className="text-sm">{t("Более точный запрос", "Точніший запит", "A more focused prompt")} — {m.ask}.</p>}
                                <p className="text-sm leading-6">{m.why}</p>
                                <div className="flex flex-wrap items-center gap-4">
                                    <button onClick={() => start(index)} className="flex items-center gap-2 text-sm font-semibold"><RotateCcw size={14} />{retry}</button>
                                    {index + 1 < missions.length ? <button onClick={() => start(index+1)} className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-bold text-white">
                                        {t("Следующая миссия", "Наступна місія", "Next mission")} →
                                    </button> : demo && plans}
                                </div>
                            </div>}
                        </div>
                    </section>
                </div>
            </div>
        </div>
    )
}
