"use client"

import { useState } from "react"
import { useLocale } from "next-intl"
import { ArrowRight, ArrowUpRight, Bot, Check, ChevronRight, CreditCard, FlaskConical, Play, Terminal, UserRound } from "lucide-react"
import type { missionsFor } from "./missions"
import { PromptCoach } from "./PromptCoach"

type Mission = ReturnType<typeof missionsFor>[number]

function useCopy() {
    const locale = useLocale()
    return (ru: string, uk: string, en: string) => locale === "ru" ? ru : locale === "uk" ? uk : en
}

export function Briefing({ mission, index, round, begin }: {
    mission: Mission, index: number, round: number, begin: (focused: boolean, draft?: string) => void
}) {
    const t = useCopy()
    const [selected, setSelected] = useState<boolean | null>(null)
    const [custom, setCustom] = useState(true)
    const [sent, setSent] = useState<boolean[]>([])
    const order = (index * 3 + round) % 7 < 3 ? [false,true] : [true,false]
    const lead = ["Alex", "Maya", "Leo"][index % 3]
    const role = ["QA Lead", "Frontend", "Product"][index % 3]
    const prompt = (focus: boolean) => focus ? mission.ask : mission.trap
    const response = (focus: boolean) => focus ? mission.sim.focused : mission.sim.shallow
    return <div className="space-y-5">
        <div className="flex items-start gap-3">
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-teal-300 to-cyan-500 text-sm font-black text-slate-950">{lead[0]}</div>
            <div className="min-w-0 flex-1">
                <div className="mb-1.5 flex items-baseline gap-2 text-sm"><strong>{lead}</strong><span className="text-xs text-muted-foreground">{role}</span></div>
                <p className="text-sm leading-6">{mission.brief}</p>
            </div>
        </div>
        {index === 0 ?
            <div className="relative overflow-hidden rounded-2xl border border-slate-700 bg-gradient-to-br from-slate-900 via-slate-950 to-indigo-950 p-4 text-white sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 text-sm font-bold"><CreditCard size={18} className="text-teal-300" />Checkout · #42</span>
                    <span className="rounded-full bg-amber-400/10 px-2.5 py-1 font-mono text-xs text-amber-300">2 × Pay · 80 ms</span>
                </div>
                <div className="mt-5 grid grid-cols-3 gap-2">
                    {mission.evidence.split("\n").map((line,i) => <div key={line} className="min-w-0">
                        <div className="mb-2 flex items-center"><span className={`h-2.5 w-2.5 shrink-0 rounded-full ${i === 2 ? "bg-teal-300" : "bg-violet-400"}`} /><span className="h-px w-full bg-slate-600" /></div>
                        <div className="text-xs font-semibold sm:text-sm">{line.slice(13)}</div>
                        <div className="mt-1 font-mono text-[10px] text-slate-400 sm:text-xs">{line.slice(0,12)}</div>
                    </div>)}
                </div>
            </div> :
            <pre className="flex items-start gap-3 whitespace-pre-wrap rounded-xl bg-slate-950 p-4 font-mono text-sm leading-6 text-cyan-200 [overflow-wrap:anywhere]"><Terminal size={18} className="mt-0.5 shrink-0" />{mission.evidence}</pre>}
        <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="flex items-center gap-2 text-sm font-bold"><Bot size={19} className="text-violet-500" />QA Copilot</h3>
            <span className="text-xs text-muted-foreground">{t("Симуляция · без внешнего AI", "Симуляція · без зовнішнього AI", "Simulation · no external AI")}</span>
        </div>
        <div className="grid grid-cols-2 rounded-xl bg-muted p-1 text-sm font-semibold">
            {[t("Свой промпт", "Власний промпт", "Write a prompt"), t("Готовые варианты", "Готові варіанти", "Use examples")].map((name,i) =>
                <button key={name} onClick={() => setCustom(i === 0)} aria-pressed={custom === (i === 0)}
                    className={`rounded-lg px-2 py-2 ${custom === (i === 0) ? "bg-background shadow-sm" : "text-muted-foreground"}`}>{name}</button>)}
        </div>
        <div hidden={!custom}><PromptCoach mission={mission} index={index} begin={begin} /></div>
        {!custom && (sent.length === 0 ? <>
            <p className="text-sm text-muted-foreground">{t("Какой запрос отправишь вместе с данными задачи?", "Який запит надішлеш разом із даними задачі?", "Which prompt would you send with the task data?")}</p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {order.map((focus, i) => <button key={i} aria-pressed={selected === focus} onClick={() => setSelected(focus)}
                    className={`flex items-start gap-3 rounded-xl border p-4 text-left text-sm leading-6 transition-colors hover:border-violet-500 ${selected === focus ? "border-violet-500 bg-violet-500/10" : "border-border bg-background/50"}`}>
                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md bg-violet-500/15 text-xs font-bold text-violet-700 dark:text-violet-300">{selected === focus ? <Check size={14}/> : i ? "B" : "A"}</span>
                    {prompt(focus)}
                </button>)}
            </div>
            <button disabled={selected === null} onClick={() => { if (selected !== null) setSent([selected]) }}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-bold text-white hover:bg-violet-700 disabled:opacity-50 sm:ml-auto sm:w-auto">
                {t("Отправить запрос", "Надіслати запит", "Send prompt")} <ArrowUpRight size={16}/>
            </button>
        </> : <div aria-live="polite" className="space-y-4">
            {sent.map(focus => <div key={String(focus)} className="space-y-3 motion-safe:animate-in motion-safe:fade-in">
                <div className="ml-auto flex w-fit max-w-[94%] items-start gap-2 rounded-2xl rounded-tr-sm bg-violet-600 px-4 py-3 text-sm leading-6 text-white">
                    <UserRound size={16} className="mt-1 shrink-0" />{prompt(focus)}
                </div>
                <div className="flex items-start gap-3 rounded-2xl rounded-tl-sm bg-muted/70 p-4 text-sm leading-6">
                    <Bot size={19} className="mt-0.5 shrink-0 text-violet-500" />{response(focus)}
                </div>
            </div>)}
            <div className="flex flex-wrap items-center justify-between gap-3">
                {sent.length === 1 && <button className="text-sm font-medium underline underline-offset-4" onClick={() => setSent([...sent, !sent[0]])}>
                    {t("Сравнить со вторым запросом", "Порівняти з другим запитом", "Compare the other prompt")}
                </button>}
                <button onClick={() => begin(sent.includes(true))} className="ml-auto flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-bold text-white hover:bg-violet-700">
                    {t("Проверить ответ", "Перевірити відповідь", "Verify the answer")} <ArrowRight size={16} />
                </button>
            </div>
        </div>)}
    </div>
}

export function Experiment({ index, mission }: { index: number, mission: Mission }) {
    const t = useCopy()
    const [attempt, setAttempt] = useState<number | null>(null)
    const [qty, setQty] = useState(1)
    if (index > 2) return <pre className="my-4 whitespace-pre-wrap rounded-xl bg-slate-950 p-4 text-sm leading-6 text-amber-200">{mission.reveal}</pre>
    const samples = index === 0
        ? [t("Один клик", "Один клік", "One click"),t("Двойной клик", "Подвійний клік", "Double click")]
        : [t("Баннер виден", "Банер видно", "Banner visible"), t("Баннер скрыт", "Банер приховано", "Banner hidden")]
    return <div className="my-4 rounded-xl border border-slate-700 bg-slate-950 p-4 text-slate-100">
        <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-cyan-300"><FlaskConical size={16}/>{t("Тестовый стенд · симуляция", "Тестовий стенд · симуляція", "Test bench · simulation")}</div>
        {index === 2 ? <>
            <div className="flex flex-wrap gap-2">{[0,1,2,9,10,11].map(n => <button key={n} aria-pressed={qty===n} onClick={() => setQty(n)}
                className={`h-9 w-9 rounded-lg text-sm font-semibold ${qty===n ? "bg-violet-600" : "bg-slate-800"}`}>{n}</button>)}</div>
            <p role="status" className="mt-4 flex flex-wrap items-center gap-2 font-mono text-sm">qty = {qty}<ChevronRight size={14}/>spec {qty>=1 && qty<=10 ? "✓" : "✗"}<ChevronRight size={14}/><span className={qty===10 ? "text-amber-300" : "text-teal-300"}>UI {qty >=1 && qty < 10 ? "✓" : "✗"}</span></p>
        </> : <>
            <div className="flex flex-wrap gap-2">{samples.map((label, i) => <button key={label} aria-pressed={attempt===i} onClick={() => setAttempt(i)}
                className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold hover:bg-violet-600 ${attempt===i ? "bg-violet-600" : "bg-slate-800"}`}><Play size={13} />{label}</button>)}</div>
            <pre role="status" className="mt-4 whitespace-pre-wrap text-xs leading-6 text-teal-300">{attempt === null
                ? t("Выбери условие и сравни результаты.", "Обери умову й порівняй результати.", "Choose a condition and compare results.")
                : index === 0 ? attempt === 0 ? "POST /pay → 201 #A71\norder=42 · settled=1" : mission.reveal
                : attempt === 0 ? "visible = true\nassertions = 0\nPASS" : mission.reveal}</pre>
        </>}
    </div>
}
