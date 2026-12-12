"use client"

import { useState } from "react"
import { useLocale } from "next-intl"
import { ArrowRight, Binary, Check, Code2, FileSearch, GitCompare, GripVertical, ListOrdered, X } from "lucide-react"
import type { Challenge } from "./challenges"

type Props = {
    challenge: Challenge
    locked: boolean
    onConfirm: (correct: boolean, picks: number[]) => void
    round: number
    stack: string
}

export function ChallengePanel({ challenge, locked, onConfirm, round, stack }: Props) {
    const locale = useLocale()
    const t = (ru: string, uk: string, en: string) => locale === "ru" ? ru : locale === "uk" ? uk : en
    const { kind, items, answer, question, reason } = challenge
    const [picks, setPicks] = useState<number[]>([])
    const builder = kind === "prompt"
    const duel = kind === "duel"
    const code = kind === "code"
    const final = kind === "final"
    const ordered = challenge.ordered
    const correct = picks.length === answer.length && answer.every((n, i) => ordered ? n === picks[i] : picks.includes(n))
    const slots = [t("Контекст", "Контекст", "Context"), t("Действие", "Дія", "Action"), t("Формат", "Формат", "Format")]
    const modes = {
        code: [Code2, t("Ревью кода", "Рев’ю коду", "Code review")],
        duel: [GitCompare, t("Битва решений", "Битва рішень", "Solution duel")],
        trace: [Binary, t("Анализ данных", "Аналіз даних", "Data analysis")],
        prompt: [ListOrdered, t("Конструктор промпта", "Конструктор промпту", "Prompt builder")],
        final: [FileSearch, t("Дело №419", "Справа №419", "Case #419")],
    } as const
    const [Icon, label] = modes[kind]
    const order = builder ? [[2,0,3,1], [3,1,0,2], [1,3,2,0]][round % 3] : items.map((_, i) => i)
    if (duel && round % 2) order.reverse()
    function toggle(i: number) {
        if (picks.includes(i)) setPicks(picks.filter(n => n !== i))
        else if (answer.length === 1) setPicks([i])
        else if (picks.length < answer.length) setPicks([...picks, i])
    }

    return (
        <div className="mt-5">
            <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-violet-700 dark:text-violet-300">
                <Icon size={16} />{label}
                <span className="ml-auto font-mono tabular-nums">{picks.length} / {answer.length}</span>
            </div>
            <h3 className="mb-3 text-base font-semibold leading-6">{question}</h3>
            {builder && <div className="mb-3 space-y-2">
                {slots.map((slot, i) => (
                    <button key={slot} disabled={locked || picks[i] === undefined} onClick={() => toggle(picks[i])}
                        className={`flex w-full items-center gap-3 rounded-xl border border-dashed p-3 text-left text-sm ${picks[i] === undefined ? "border-border text-muted-foreground" : "border-violet-500/50 bg-violet-500/10"}`}>
                        <span className="font-mono text-xs text-violet-600 dark:text-violet-300">0{i+1}</span>
                        <span className="flex-1"><strong>{slot}</strong> {items[picks[i]]}</span>
                        {picks[i] !== undefined && !locked && <X size={15} />}
                    </button>
                ))}
            </div>}
            <div className={duel ? "grid grid-cols-1 gap-3 sm:grid-cols-2" : builder ? "grid grid-cols-1 gap-2" : "overflow-hidden rounded-xl border border-slate-800 bg-slate-950 py-2 text-slate-200"}>
                {!builder && !duel && <div className="flex items-center gap-2 border-b border-slate-800 px-4 pb-2 font-mono text-xs text-slate-400">
                    <span className="h-2 w-2 rounded-full bg-cyan-400" />
                    {code ? stack : final ? "release / build-419" : "trace.log"}
                </div>}
                {order.map((i, pos) => {
                    const selected = picks.includes(i)
                    const target = answer.includes(i)
                    const full = !selected && picks.length === answer.length && answer.length > 1
                    const status = locked && target ? "bg-emerald-500/20 ring-1 ring-inset ring-emerald-500" :
                        locked && selected ? "bg-rose-500/20 ring-1 ring-inset ring-rose-500" :
                        selected ? "bg-violet-500/20 ring-1 ring-inset ring-violet-500" : ""
                    return (
                        <button key={i} disabled={locked || full} aria-pressed={selected} onClick={() => toggle(i)}
                            className={`flex w-full min-w-0 items-start gap-3 text-left text-sm leading-6 transition-colors enabled:hover:bg-violet-500/15 ${status} ${duel
                                ? "flex-col rounded-xl border border-border p-4" : builder ? "rounded-xl border border-border p-3" : "px-3 py-2 font-mono text-[13px]"}`}>
                            <span className={`flex h-6 shrink-0 items-center justify-center gap-2 font-mono text-xs ${duel ? "font-bold" : "w-6"}`}>
                                {locked && target ? <Check size={16} /> : locked && selected ? <X size={16} /> :
                                    duel ? (pos ? "AI · B" : "AI · A") : code ? String(i+1).padStart(2,"0") :
                                    selected ? picks.indexOf(i)+1 : builder ? <GripVertical size={14} /> : "□"}
                            </span>
                            <span className="min-w-0 whitespace-pre-wrap [overflow-wrap:anywhere]">{items[i]}</span>
                        </button>
                    )
                })}
            </div>
            {!locked ? (
                <div className="mt-4 flex flex-wrap items-center gap-4">
                    <button disabled={picks.length !== answer.length} onClick={() => onConfirm(correct, picks)}
                        className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-700 disabled:opacity-50">
                        {builder ? t("Проверить промпт", "Перевірити промпт", "Check prompt") : t("Проверить выбор", "Перевірити вибір", "Check selection")} <ArrowRight size={16} />
                    </button>
                    {picks.length > 0 && <button onClick={() => setPicks([])} className="text-sm text-muted-foreground">{t("Сбросить", "Скинути", "Clear")}</button>}
                </div>
            ) : (
                <div role="status" className="mt-4 rounded-xl bg-muted/60 p-4 text-sm leading-6">
                    <strong className={correct ? "text-emerald-700 dark:text-emerald-400" : "text-amber-700 dark:text-amber-400"}>
                        {correct ? t("Точно! 50/50 XP", "Влучно! 50/50 XP", "Correct! 50/50 XP") : t("Есть упущение", "Є недолік", "Something was missed")}
                    </strong>
                    <p>{reason}</p>
                    {ordered && !correct && <p className="mt-2">{answer.map(i => items[i]).join(" → ")}</p>}
                </div>
            )}
        </div>
    )
}
