"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import { useLocale } from "next-intl"
import { ArrowLeft, Check, Lock, RotateCcw, Sparkles, Trophy } from "lucide-react"
import { Link } from "@/i18n/routing"
import type { missionsFor } from "./missions"
import { ChallengePanel } from "./ChallengePanel"
import { Briefing, Experiment } from "./Briefing"
import { PromptLibrary } from "./PromptLibrary"
import { generalPrompts } from "@/lib/ai-module"
import { Glossary } from "./Glossary"
import { attemptPoints, restoreScore } from "./coach"
import { Audit, AuditReview, type Verdict } from "./Audit"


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
    const [stage, setStage] = useState(0)
    const [promptPoints, setPromptPoints] = useState(0)
    const [draft, setDraft] = useState("")
    const [audits, setAudits] = useState<number[]>([])
    const [request, setRequest] = useState(-1)
    const [decisions, setDecisions] = useState<Verdict[]>([])
    const [earned, setEarned] = useState(0)
    const [index, setIndex] = useState(0)
    const [answers, setAnswers] = useState<boolean[]>([])
    const [evidence, setEvidence] = useState<number[]>([])
    const [best, setBest] = useState<Record<number, number>>({})
    const [round, setRound] = useState(0)
    const [saved, setSaved] = useState(true)
    const panel = useRef<HTMLElement>(null)
    const m = missions[index]
    const final = m.challenge?.kind === "final"
    const complete = answers.length === 2
    const completed = missions.filter((_, i) => best[i] === 100).length
    const xp = missions.reduce((sum, _, i) => sum + (best[i] ?? 0), 0)
    const ranks = ["AI Beginner", "Prompt Engineer", "AI QA Analyst", "AI Automation Engineer", "AI QA Master"]
    const thresholds = [0,300,700,1200,2000]
    const rank = thresholds.filter(value => xp >= value).length - 1
    const nextRank = thresholds[rank+1]
    const attempted = missions.filter((_,i) => best[i] !== undefined).length
    const demo = missions.length < titles.length
    const skills = [
        ["trace", t("Анализ данных", "Аналіз даних", "Data analysis")],
        ["code", t("Ревью кода", "Рев’ю коду", "Code review")],
        ["prompt", t("Промпты", "Промпти", "Prompting")],
        ["duel", t("Сравнение решений", "Порівняння рішень", "Comparing solutions")],
        ["final", t("Решение о релизе", "Рішення про реліз", "Release decision")],
    ] as const
    const nextPractice = missions.findIndex((_, i) => i !== index && best[i] !== 100)
    useEffect(() => {
        try {
            const data = JSON.parse(localStorage.getItem(storageKey) || "{}")
            const scores: Record<number, number> = {}
            titles.forEach((_, i) => {
                const score = restoreScore(data?.[i])
                if (score !== undefined) scores[i] = score
            })
            setBest(scores)
            const stored = JSON.parse(localStorage.getItem(storageKey + ":audits") || "[]")
            if (Array.isArray(stored)) setAudits(stored.filter(Number.isInteger))
            const first = missions.findIndex((_, i) => scores[i] !== 100)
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
        setStage(0)
        setDraft("")
        setPromptPoints(0)
        setDecisions([])
        setEarned(0)
        setAnswers([])
        setEvidence([])
        setIndex(i)
        setRound(n => n + 1)
    }

    function advance(step: number) {
        revealTop()
        setStage(step)
    }

    function finish(verdicts: Verdict[], choice: number) {
        setRequest(choice)
        const passed = choice === 0 && verdicts.every(v => v.variant === v.answer)
        const score = attemptPoints(promptPoints, answers[0], passed)
        setDecisions(verdicts)
        setAnswers([answers[0], passed])
        setEarned(Math.max(0, score - (best[index] ?? 0)))
        const next = { ...best, [index]: Math.max(best[index] ?? 0, score) }
        const updated = passed ? [...new Set([...audits, index])] : audits
        setBest(next)
        setAudits(updated)
        try {
            localStorage.setItem(storageKey, JSON.stringify(next))
            localStorage.setItem(storageKey + ":audits", JSON.stringify(updated))
        } catch { setSaved(false) }
        advance(5)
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
                            {titles.map((title, i) => <option key={title} value={i} disabled={i >= missions.length}>{i+1}. {title} {i >= missions.length ? "🔒" : best[i] === 100 ? "✓" : ""}</option>)}
                        </select>
                        <nav className="hidden max-h-[45vh] overflow-y-auto lg:block">
                            {titles.map((title, i) => <button key={title} disabled={i >= missions.length} onClick={() => start(i)}
                                aria-current={index === i ? "step" : undefined}
                                className={`flex w-full items-center gap-2 rounded-lg p-2.5 text-left text-sm disabled:opacity-50 ${i === index ? "bg-violet-500/10 font-semibold text-violet-700 dark:text-violet-300" : "enabled:hover:bg-muted"}`}>
                                <span className="w-5 shrink-0 font-mono text-xs">{i >= missions.length ? <Lock size={13} /> : best[i] === 100 ? <Check className="text-emerald-500" size={15} /> : String(i+1).padStart(2,"0")}</span>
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
                        <ol className="my-5 grid grid-cols-3 gap-2 sm:grid-cols-6">
                            {[t("Цель","Мета","Goal"), t("Пример","Приклад","Example"), t("Промпт","Промпт","Prompt"), t("Практика","Практика","Practice"), t("Аудит","Аудит","Audit"), t("Разбор","Розбір","Debrief")].map((label,i) =>
                                <li key={label} aria-current={stage === i ? "step" : undefined}
                                    className={"border-t-[3px] pt-1.5 text-xs font-semibold " + (stage === i ? "border-violet-500 text-violet-700 dark:text-violet-300" : stage > i ? "border-emerald-500 text-muted-foreground" : "border-muted text-muted-foreground")}>
                                    {i+1}. {label}
                                </li>)}
                        </ol>
                        <Glossary key={index} terms={m.lesson.terms} />
                        {stage <= 2 && <Briefing round={round} key={index+"-"+round} mission={m} index={index} step={stage} advance={advance}
                            begin={(text, points) => { setPromptPoints(points); setDraft(text); advance(3) }} />}
                        {stage === 3 && m.challenge && <>
                            <p className="text-sm leading-6">{m.brief}</p>
                            {index < 3 ? <Experiment index={index} mission={m} /> : <pre className="my-3 whitespace-pre-wrap rounded-xl bg-slate-950 p-4 text-sm text-cyan-200">{m.evidence}</pre>}
                            <ChallengePanel key={index + "-" + round} stack={stack} challenge={m.challenge} round={round}
                                locked={answers.length > 0} onConfirm={(correct, picks) => { setEvidence(picks); setAnswers([correct]) }} />
                            {answers.length > 0 && <button onClick={() => advance(4)}
                                className="mt-4 rounded-xl bg-violet-600 px-5 py-3 text-sm font-bold text-white hover:bg-violet-700">
                                {t("К самостоятельному заданию", "До самостійного завдання", "Independent task")} →
                            </button>}
                        </>}
                        {stage === 4 && <Audit data={m.audit} onSubmit={finish} />}
                        <div aria-live="polite">
                            {complete && <div className="mt-5 space-y-3 rounded-xl bg-muted/60 p-4">
                                <h3 className="flex flex-wrap justify-between gap-2 font-bold">
                                    {t("Результат попытки", "Результат спроби", "Attempt result")} · {attemptPoints(promptPoints, answers[0], answers[1])}/100 XP
                                    <span className="text-violet-700 dark:text-violet-300">+{earned} XP</span>
                                </h3>
                                <p className="text-xs text-muted-foreground">{t("К общему опыту добавляется только улучшение лучшего результата.", "До загального досвіду додається лише покращення найкращого результату.", "Only improvements over your best score add XP.")}</p>
                                <h4 className="font-bold">{t("Промпт","Промпт","Prompt")} · {promptPoints}/40 XP</h4>
                                <h4 className="font-bold">{t("Практика","Практика","Practice")} · {answers[0] ? 30 : 0} XP</h4>
                                <pre className="whitespace-pre-wrap rounded-lg bg-background p-3 text-xs">{m.reveal}</pre>
                                <p className="text-sm">{m.fix}. {m.why}</p>
                                <h4 className="font-bold">{t("Аудит","Аудит","Audit")} · {decisions.filter(v => v.answer === v.variant).length + Number(request === 0)}/4 · {answers[1] ? 30 : 0} XP</h4>
                                <AuditReview request={request} data={m.audit} answers={decisions} />
                                <div className="rounded-xl bg-background p-4 text-sm">
                                    <strong>{t("Твой промпт", "Твій промпт", "Your prompt")}</strong>
                                    <p className="my-2 whitespace-pre-wrap text-muted-foreground">{draft}</p>
                                    <p>{answers[1]
                                        ? t("Попробуй добавить условие, при котором помощник должен воздержаться от вывода.", "Спробуй додати умову, за якої помічник має утриматися від висновку.", "Try adding a condition under which the assistant should withhold judgement.")
                                        : t("Попроси отделить факт от предположения и указать недостающее доказательство.", "Попроси відокремити факт від припущення й вказати відсутній доказ.", "Ask the assistant to separate facts from assumptions and name the missing evidence.")}</p>
                                </div>
                                {final && (
                                    <a download="QA-419.txt" className="block text-sm font-semibold underline underline-offset-4"
                                        href={"data:text/plain;charset=utf-8," + encodeURIComponent([
                                            "AI QA Lab · QA-419 · " + stack, m.evidence,
                                            ...evidence.map(i => m.challenge!.items[i]),
                                            m.audit.claim, m.audit.sample, m.audit.followUp[request],
                                            ...decisions.map(v => [m.audit.lines[v.variant], m.audit.labels[v.answer], "→", m.audit.labels[v.variant]].join(" · ")),
                                            t("Разбор", "Розбір", "Debrief") + " · " + m.challenge!.reason,
                                            m.fix, m.why, attemptPoints(promptPoints, answers[0], answers[1]) + " / 100 XP",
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
                                            const mastered = group.filter(i => best[i] === 100).length
                                            return <div key={kind}>
                                                <div className="mb-1 flex justify-between gap-2 text-xs font-medium">
                                                    <span>{label}</span><span>{mastered}/{group.length}</span>
                                                </div>
                                                <div className="flex gap-1" aria-hidden="true">
                                                    {group.map(i => <span key={i} className={`h-1.5 flex-1 rounded-full ${best[i] === 100 ? "bg-emerald-500" : best[i] > 0 ? "bg-amber-500" : "bg-muted"}`} />)}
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
