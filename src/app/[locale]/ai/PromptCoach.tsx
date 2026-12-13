"use client"

import { useState } from "react"
import { useLocale } from "next-intl"
import { ArrowRight, Check, CircleDashed, Undo2 } from "lucide-react"
import { reviewPrompt } from "./coach"
import type { missionsFor } from "./missions"

type Mission = ReturnType<typeof missionsFor>[number]

export function PromptCoach({ mission, index, begin }: {
    mission: Mission
    index: number
    begin: (focused: boolean, draft: string) => void
}) {
    const locale = useLocale()
    const t = (ru: string, uk: string, en: string) => locale === "ru" ? ru : locale === "uk" ? uk : en
    const [draft, setDraft] = useState("")
    const [history, setHistory] = useState<string[]>([])
    const current = history.at(-1)
    const reviewed = current !== undefined && draft.trim() === current
    const result = reviewPrompt(draft, index, locale, mission.ask)
    const previous = history.length > 1 ? reviewPrompt(history[history.length-2], index, locale, mission.ask) : null

    return <div className="space-y-3">
        <label className="block text-sm font-semibold">
            {t("Что поручишь помощнику?", "Що доручиш помічнику?", "What should the assistant do?")}
            <textarea maxLength={1600} rows={4} value={draft} onChange={e => setDraft(e.target.value)}
                placeholder={t("Опиши ситуацию, что проверить и как представить результат…", "Опиши ситуацію, що перевірити і як подати результат…", "Describe the situation, what to check and how to present the result…")}
                className="mt-2 block w-full resize-y rounded-xl border border-border bg-background p-3 text-sm font-normal leading-6 focus:outline-violet-500" />
        </label>
        <div className="flex items-start justify-between gap-3 text-xs text-muted-foreground">
            <p>{t("Локальная проверка по ключевым словам. Не вводи секреты и личные данные.", "Локальна перевірка за ключовими словами. Не вводь секрети й особисті дані.", "Local keyword checks. Keep secrets and personal data out.")}</p>
            <span className="tabular-nums">{draft.length}/1600</span>
        </div>
        <div className="flex flex-wrap gap-2">
            {result.checks.map(c => <span key={c.label} className={`inline-flex items-center gap-1.5 rounded-lg border px-2 py-1 text-xs font-medium ${c.word ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : "border-border text-muted-foreground"}`}>
                {c.word ? <Check size={13} /> : <CircleDashed size={13} />}{c.label}
            </span>)}
        </div>
        {!reviewed && <div className="flex flex-wrap items-center justify-between gap-3">
            {current && <button onClick={() => setDraft(current)} className="inline-flex items-center gap-2 text-xs"><Undo2 size={14}/>{t("Вернуть версию", "Повернути версію", "Restore draft")}</button>}
            <button disabled={!draft.trim()} onClick={() => setHistory(prev => [...prev.slice(-1), draft.trim()])}
                className="ml-auto rounded-xl bg-violet-600 px-5 py-3 text-sm font-bold text-white hover:bg-violet-700 disabled:opacity-50">
                {t("Разобрать мой промпт", "Розібрати мій промпт", "Review my prompt")} →
            </button>
        </div>}
        {reviewed && <div className="space-y-3" role="status">
            <div className="space-y-3 rounded-xl border border-violet-500/25 bg-violet-500/5 p-4 text-sm">
                <div className="flex items-center justify-between gap-2 font-bold">
                    <span>{t("Структура запроса", "Структура запиту", "Prompt structure")}</span>
                    <span>{previous && previous.count+" → "}{result.count}/4</span>
                </div>
                {result.checks.map(c => <div key={c.label} className="flex flex-wrap items-baseline gap-x-2">
                    <span className="font-semibold">{c.label}</span>
                    {c.word ? <span className="text-emerald-700 dark:text-emerald-300">«{c.word}»</span> : <span className="text-muted-foreground">{c.tip}</span>}
                </div>)}
                {result.count === 4 && <p>{t("Все элементы найдены. Проверь, сможет ли другой инженер повторить проверку по этому тексту.", "Усі елементи знайдено. Перевір, чи зможе інший інженер повторити перевірку за цим текстом.", "All cues found. Could a teammate reproduce your check from this text?")}</p>}
                {previous && <details><summary className="cursor-pointer text-xs">{t("Предыдущая версия", "Попередня версія", "Previous draft")}</summary>
                    <p className="mt-2 whitespace-pre-wrap">{history[0]}</p></details>}
            </div>
            <div className="rounded-xl bg-muted/60 p-4 text-sm leading-6">
                <strong>{t("Пример ответа по сценарию", "Приклад відповіді за сценарієм", "Scripted example response")}</strong>
                <p>{result.focused ? mission.sim.focused : t("Какие данные нужно сопоставить и какой вывод проверить?", "Які дані потрібно зіставити та який висновок перевірити?", "What evidence should I compare and what claim should I verify?")}</p>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-muted-foreground">{t("Измени текст выше, чтобы сравнить версии.", "Зміни текст вище для порівняння версій.", "Edit above to compare drafts.")}</span>
                <button onClick={() => begin(result.focused, current)} className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-bold text-white">
                    {t("К проверке", "До перевірки", "Verify")} <ArrowRight size={15} />
                </button>
            </div>
        </div>}
    </div>
}
