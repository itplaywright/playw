"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import { useLocale } from "next-intl"
import { ArrowLeft, Check, Lock, RotateCcw, Sparkles, Trophy, X } from "lucide-react"
import { Link } from "@/i18n/routing"
import type { missionsFor } from "./missions"
import { ChallengePanel } from "./ChallengePanel"
import { Briefing, Experiment } from "./Briefing"
import { PromptLibrary } from "./PromptLibrary"
import { generalPrompts } from "@/lib/ai-module"
import { Audit } from "./Audit"
import { reviewPrompt } from "./coach"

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
    const [tab, setTab] = useState(0)
    const [template, setTemplate] = useState<number | null>(null)
    const [focused, setFocused] = useState<boolean | null>(null)
    const [draft, setDraft] = useState("")
    const [audits, setAudits] = useState<number[]>([])
    const [reviewed, setReviewed] = useState(false)
    const [earned, setEarned] = useState(0)
    const [index, setIndex] = useState(0)
    const [answers, setAnswers] = useState<boolean[]>([])
    const [evidence, setEvidence] = useState<number[]>([])
    const [best, setBest] = useState<Record<number, number>>({})
    const [round, setRound] = useState(0)
    const [saved, setSaved] = useState(true)
    const panel = useRef<HTMLElement>(null)
    const m = missions[index]
    const feedback = draft ? reviewPrompt(draft, index, locale, m.ask) : null
    const final = m.challenge?.kind === "final"
    const complete = answers.length === 2
    const completed = missions.filter((_, i) => best[i] === 2).length
    const xp = missions.reduce((sum, _, i) => sum + (best[i] ?? 0) * 50, 0)
    const ranks = ["AI Beginner", "Prompt Engineer", "AI QA Analyst", "AI Automation Engineer", "AI QA Master"]
    const thresholds = [0,300,700,1200,2000]
    const rank = thresholds.filter(value => xp >= value).length - 1
    const nextRank = thresholds[rank+1]
    const stage = focused === null ? 0 : !reviewed ? 1 : !complete ? 2 : 3
    const attempted = missions.filter((_,i) => best[i] !== undefined).length
    const demo = missions.length < titles.length
    const skills = [
        ["trace", t("Анализ данных", "Аналіз даних", "Data analysis")],
        ["code", t("Ревью кода", "Рев’ю коду", "Code review")],
        ["prompt", t("Промпты", "Промпти", "Prompting")],
        ["duel", t("Сравнение решений", "Порівняння рішень", "Comparing solutions")],
        ["final", t("Решение о релизе", "Рішення про реліз", "Release decision")],
    ] as const
    const nextPractice = missions.findIndex((_, i) => i !== index && best[i] !== 2)
    useEffect(() => {
        try {
            const data = JSON.parse(localStorage.getItem(storageKey) || "{}")
            const scores: Record<number, number> = {}
            titles.forEach((_, i) => {
                if ([0, 1, 2].includes(data?.[i])) scores[i] = data[i]
            })
            setBest(scores)
            const stored = JSON.parse(localStorage.getItem(storageKey + ":audits") || "[]")
            if (Array.isArray(stored)) setAudits(stored.filter(Number.isInteger))
            const first = missions.findIndex((_, i) => scores[i] !== 2)
            setIndex(first < 0 ? 0 : first)
        } catch { setSaved(false) }
    }, [storageKey, titles, missions])

    function revealTop() {
        if (panel.current && panel.current.getBoundingClientRect().top < 0) {
            panel.current.scrollIntoView({ block: "start" })
        }
    }

    function start(i: number) {
        revealTop()
        setFocused(null)
        setDraft("")
        setReviewed(false)
        setEarned(0)
        setAnswers([])
        setEvidence([])
        setIndex(i)
        setRound(n => n + 1)
    }

    function choose(correct: boolean) {
        const result = [...answers, correct]
        setAnswers(result)
        if (result.length !== 2) return
        const score = result.filter(Boolean).length
        setEarned(Math.max(0, score - (best[index] ?? 0)) * 50)
        revealTop()
        const next = { ...best, [index]: Math.max(best[index] ?? 0, score) }
        setBest(next)
        try { localStorage.setItem(storageKey, JSON.stringify(next)) } catch { setSaved(false) }
    }

    function options(step: number, good: string, bad: string) {
        const order = [true, false]
        if ((index * 7 + step * 3 + round) % 11 < 5) order.reverse()
        return (
            <div className="mt-3 grid grid-cols-1 gap-2">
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
        <div data-ai-lab="" className="mx-auto w-full min-w-0 max-w-6xl px-4 py-7 sm:px-8 [overflow-wrap:anywhere]">
            <Link href="/dashboard" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
                <ArrowLeft size={16} />{t("К курсу", "До курсу", "Back to course")}
            </Link>
            <header className="my-5 flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="flex items-center gap-3 text-3xl font-bold tracking-tight"><Sparkles className="text-violet-500" />AI QA Lab</h1>
                    <p className="mt-2 text-sm text-muted-foreground">{stack}</p>
                </div>
                <div className="flex w-full rounded-xl bg-muted p-1 text-xs font-semibold sm:w-auto sm:text-sm">
                    {[t("Миссии", "Місії", "Missions"), t("Промпты", "Промпти", "Prompts"), t("Справочник", "Довідник", "Guide")].map((label, i) =>
                        <button key={label} aria-pressed={tab === i} onClick={() => { setTemplate(null); setTab(i) }}
                            className={`flex-1 whitespace-nowrap rounded-lg px-1 py-2 sm:px-4 ${tab === i ? "bg-background shadow-sm" : "text-muted-foreground"}`}>{label}
                            {i===1 && <span className="ml-1 hidden rounded-md bg-violet-500/15 px-1.5 py-0.5 text-xs text-violet-700 dark:text-violet-300 sm:inline">{generalPrompts + missions.length}</span>}
                        </button>)}
                </div>
            </header>
            <div hidden={tab !== 1}>{tab === 1 && <PromptLibrary storageKey={storageKey} stack={stack} missions={missions} initialMission={template} initialDraft={template === index ? draft : ""} />}</div>
            <div hidden={tab !== 2}>{children}</div>
            <div hidden={tab !== 0}>
                <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[18rem_minmax(0,1fr)]">
                    <aside className="min-w-0 rounded-2xl border border-border bg-card p-4">
                        <div className="mb-4 rounded-xl border border-violet-500/20 bg-gradient-to-br from-violet-500/15 to-indigo-500/5 p-3">
                            <div className="flex items-center gap-2 text-sm font-bold"><Trophy size={17} className="shrink-0 text-amber-500" />{ranks[rank]}</div>
                            <div className="my-2.5 h-1.5 overflow-hidden rounded-full bg-violet-500/15"><div className="h-full rounded-full bg-violet-500 transition-[width] duration-500" style={{width: (nextRank ? (xp-thresholds[rank])/(nextRank-thresholds[rank]) : 1)*100+"%"}} /></div>
                            <div className="flex justify-between text-xs font-semibold tabular-nums"><span>{xp} XP</span><span className="text-muted-foreground">{nextRank ? nextRank+" XP" : "MAX"}</span></div>
                        </div>
                        <div className="mb-2 flex items-center justify-between text-xs font-bold">
                            <span>{t("Пройдено", "Пройдено", "Finished")}: {attempted}/{missions.length}</span>
                            <span className="text-emerald-700 dark:text-emerald-400">{t("Без ошибок", "Без помилок", "Perfect")}: {completed}</span>
                        </div>
                        <select aria-label={t("Миссия", "Місія", "Mission")} value={index} onChange={e => start(Number(e.target.value))}
                            className="w-full rounded-lg border bg-background p-2 text-sm lg:hidden">
                            {titles.map((title, i) => <option key={title} value={i} disabled={i >= missions.length}>{i+1}. {title} {i >= missions.length ? "🔒" : best[i] === 2 ? "✓" : ""}</option>)}
                        </select>
                        <nav className="hidden max-h-[45vh] overflow-y-auto lg:block">
                            {titles.map((title, i) => <button key={title} disabled={i >= missions.length} onClick={() => start(i)}
                                aria-current={index === i ? "step" : undefined}
                                className={`flex w-full items-center gap-2 rounded-lg p-2.5 text-left text-sm disabled:opacity-50 ${i === index ? "bg-violet-500/10 font-semibold text-violet-700 dark:text-violet-300" : "enabled:hover:bg-muted"}`}>
                                <span className="w-5 shrink-0 font-mono text-xs">{i >= missions.length ? <Lock size={13} /> : best[i] === 2 ? <Check className="text-emerald-500" size={15} /> : String(i+1).padStart(2,"0")}</span>
                                {title}
                            </button>)}
                        </nav>
                        <p className="mt-3 text-xs font-bold">{t("Аудиты без ошибок", "Аудити без помилок", "Perfect audits")} · {missions.filter((_, i) => audits.includes(i)).length}/{missions.length}</p>
                        <p className="mt-1 text-xs leading-5 text-muted-foreground">{saved ? t("Лучший результат в этом браузере", "Найкращий результат у цьому браузері", "Best scores in this browser") : t("Прогресс только на время сеанса", "Прогрес лише на час сеансу", "Session progress only")}</p>
                        {demo && <div className="mt-3">{plans}</div>}
                    </aside>
                    <section ref={panel} className="min-w-0 scroll-mt-20 rounded-2xl border border-border bg-card p-5 sm:p-7">
                        <div className="flex justify-between text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-violet-400">
                            <span>QA-{String(index+1).padStart(2,"0")} · {t("Симуляция", "Симуляція", "Simulation")}</span>
                            <span>100 XP</span>
                        </div>
                        <h2 className="mt-2 text-2xl font-bold">{m.title}</h2>
                        <ol className="my-5 grid grid-cols-4 gap-1.5">
                            {[t("Запрос","Запит","Prompt"),t("Проверка","Перевірка","Verify"),t("Решение","Рішення","Decide"),t("Итог","Підсумок","Result")].map((label,i) =>
                                <li key={label} aria-current={stage === i ? "step" : undefined} className={`border-t-[3px] pt-2 text-[10px] font-semibold sm:text-xs ${stage === i ? "border-violet-500 text-violet-700 dark:text-violet-300" : stage > i ? "border-emerald-500 text-muted-foreground" : "border-muted text-muted-foreground"}`}>{label}</li>)}
                        </ol>
                        {stage === 0 && <Briefing key={index+"-"+round} mission={m} index={index} round={round} begin={(value, text) => { setDraft(text ?? ""); setFocused(value); revealTop() }} />}
                        {stage === 1 && <>
                        <p className="rounded-xl bg-muted/60 p-3 text-sm leading-6"><strong>QA Copilot · </strong>{draft && !focused ? m.ask : focused ? m.sim.focused : m.sim.shallow}</p>
                        {m.challenge ? (
                            <ChallengePanel key={index + "-" + round} stack={stack} challenge={m.challenge} round={round}
                                locked={answers.length > 0} onConfirm={(correct, picks) => { setEvidence(picks); choose(correct) }} />
                        ) : options(0, m.ask, m.trap)}
                        {answers.length > 0 && <button onClick={() => {setReviewed(true); revealTop()}} className="mt-4 rounded-xl bg-violet-600 px-5 py-3 text-sm font-bold text-white hover:bg-violet-700">{t("Принять решение", "Ухвалити рішення", "Make a decision")} →</button>}
                        </>}
                        <div aria-live="polite">
                            {stage === 2 && <>
                                {final ? <p className="my-4 rounded-xl bg-muted p-4 text-sm">Release manager · 17:58<br />{t("«У нас готов откат. Можно выпускать сборку 419?»", "«Маємо готовий відкат. Можна випускати збірку 419?»", "“Rollback is ready. Can we ship build 419?”")}</p>
                                    : <Experiment index={index} mission={m} />}
                                <h3 className="mt-5 font-bold">{t("Твоё решение", "Твоє рішення", "Your decision")}</h3>
                                {options(1, m.fix, m.wrong)}
                            </>}
                            {complete && <div className="mt-5 space-y-3 rounded-xl bg-muted/60 p-4">
                                <div className={`rounded-xl border p-4 motion-safe:animate-in motion-safe:fade-in ${answers[1] ? "border-emerald-500/30 bg-emerald-500/10" : "border-amber-500/30 bg-amber-500/10"}`}>
                                    <div className="flex flex-wrap justify-between gap-2 font-bold">
                                        {answers[1] ? t("Решение принято", "Рішення прийнято", "Decision accepted") : t("Риск остался", "Ризик залишився", "Risk remains")}
                                        <span className="text-violet-700 dark:text-violet-300">+{earned} XP</span>
                                    </div>
                                    <p className="mt-2 font-mono text-xs">{answers[1] ? m.sim.success : m.sim.failure}</p>
                                </div>
                                <p className="text-sm">{t("Твой выбор", "Твій вибір", "Your choice")} · {answers[1] ? m.fix : m.wrong}</p>
                                {!answers[1] && <p className="text-sm font-semibold">{t("Лучше", "Краще", "Better option")} · {m.fix}</p>}
                                <h3 className="font-bold">{completed === missions.length && answers.every(Boolean) ? t("Все доступные миссии пройдены", "Усі доступні місії пройдено", "All available missions mastered") : t("Разбор", "Розбір", "Debrief")} · {answers.filter(Boolean).length}/2</h3>
                                <p className="text-sm leading-6">{m.why}</p>
                                {feedback && <div className="rounded-xl bg-background p-4 text-sm">
                                    <strong>{t("Твой промпт", "Твій промпт", "Your prompt")} · {feedback.count}/4</strong>
                                    <p className="my-2 whitespace-pre-wrap text-muted-foreground">{draft}</p>
                                    <p>{feedback.checks.find(c => !c.word)?.tip ?? t("Попробуй уточнить, что опровергнет вывод.", "Спробуй уточнити, що спростує висновок.", "Try asking what would disprove the conclusion.")}</p>
                                </div>}
                                <Audit key={index} data={m.audit} mastered={audits.includes(index)} onPass={() => {
                                    const updated = [...new Set([...audits, index])]
                                    setAudits(updated)
                                    try { localStorage.setItem(storageKey + ":audits", JSON.stringify(updated)) } catch { setSaved(false) }
                                }} />
                                <details className="rounded-xl border border-border bg-background p-3 text-sm">
                                    <summary className="cursor-pointer font-semibold">{t("Как запрос повлиял на ответ", "Як запит вплинув на відповідь", "How the prompt shaped the answer")}</summary>
                                    <div className="mt-3 grid gap-4 sm:grid-cols-2">
                                        {([ [m.trap, m.sim.shallow], [m.ask, m.sim.focused] ] as const).map(([request,reply],i) =>
                                            <div key={request} className={`border-l-2 pl-3 ${i ? "border-emerald-500" : "border-amber-500"}`}>
                                                <div className="mb-1 text-xs text-muted-foreground">{i ? t("Точнее", "Точніше", "Focused") : t("Риск ошибки", "Ризик помилки", "Risk of error")}</div>
                                                <strong>{request}</strong>
                                                <p className="mt-1 leading-6 text-muted-foreground">{reply}</p>
                                            </div>)}
                                    </div>
                                </details>
                                {final && (
                                    <a download="QA-419.txt" className="block text-sm font-semibold underline underline-offset-4"
                                        href={"data:text/plain;charset=utf-8," + encodeURIComponent([
                                            "AI QA Lab · QA-419 · " + stack, m.evidence,
                                            ...evidence.map(i => m.challenge!.items[i]),
                                            t("Мой вердикт", "Мій вердикт", "My verdict") + " · " + (answers[1] ? m.fix : m.wrong),
                                            t("Разбор", "Розбір", "Debrief") + " · " + m.challenge!.reason,
                                            m.fix, m.why, answers.filter(Boolean).length * 50 + " / 100 XP",
                                        ].join("\n"))}>
                                        ↓ {t("Скачать отчёт о релизе", "Завантажити звіт про реліз", "Download release report")}
                                    </a>
                                )}
                                <button className="inline-flex items-center gap-2 rounded-xl border border-violet-500/30 px-3 py-2 text-sm font-semibold hover:bg-violet-500/10"
                                    onClick={() => { setTemplate(index); setTab(1) }}>
                                    <Sparkles size={15} />{t("Адаптировать промпт миссии", "Адаптувати промпт місії", "Adapt this mission prompt")}
                                </button>
                                {(index === missions.length - 1 || completed === missions.length) && (
                                    <div className="space-y-3 rounded-xl border border-border bg-background p-4">
                                        <h4 className="flex items-center gap-2 text-sm font-bold">
                                            <Trophy size={16} className="text-amber-500" />
                                            {t("Карта навыков", "Карта навичок", "Skill map")} · {xp} XP
                                        </h4>
                                        {skills.map(([kind, label]) => {
                                            const group = missions.map((item, i) => item.challenge?.kind === kind ? i : -1).filter(i => i >= 0)
                                            if (!group.length) return null
                                            const mastered = group.filter(i => best[i] === 2).length
                                            return <div key={kind}>
                                                <div className="mb-1 flex justify-between gap-2 text-xs font-medium">
                                                    <span>{label}</span><span>{mastered}/{group.length}</span>
                                                </div>
                                                <div className="flex gap-1" aria-hidden="true">
                                                    {group.map(i => <span key={i} className={`h-1.5 flex-1 rounded-full ${best[i] === 2 ? "bg-emerald-500" : best[i] === 1 ? "bg-amber-500" : "bg-muted"}`} />)}
                                                </div>
                                            </div>
                                        })}
                                        {nextPractice >= 0 && <button onClick={() => start(nextPractice)} className="text-left text-sm font-semibold text-violet-700 dark:text-violet-300">
                                            {t("Потренироваться", "Потренуватися", "Practice next")} → {titles[nextPractice]}
                                        </button>}
                                    </div>
                                )}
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
