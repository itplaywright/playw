"use client"

import { useState } from "react"
import { useLocale } from "next-intl"
import { ArrowRight, Check, PencilLine } from "lucide-react"
import { promptLesson, validCriterion } from "./coach"
import type { missionsFor } from "./missions"

type Mission = ReturnType<typeof missionsFor>[number]

export function PromptCoach({ mission, index, round, begin }: {
    mission: Mission
    index: number
    round: number
    begin: (text: string, points: number) => void
}) {
    const locale = useLocale()
    const t = (ru: string, uk: string, en: string) => locale === "ru" ? ru : locale === "uk" ? uk : en
    const { blocks } = promptLesson(locale, mission, index)
    const [picks, setPicks] = useState<number[]>([-1,-1,-1,-1])
    const [draft, setDraft] = useState("")
    const [submitted, setSubmitted] = useState(false)
    const [editing, setEditing] = useState(false)
    const [previous, setPrevious] = useState("")
    const [step, setStep] = useState(0)
    const valid = validCriterion(draft)
    const ready = picks.every(p => p >= 0) && valid
    const points = picks.filter(p => p === 0).length * 10
    const criterion = t("Мой критерий", "Мій критерій", "My criterion")
    const prompt = (answers: number[]) => [
        ...blocks.map((b, i) => b.name + " — " + b.options[answers[i]]),
        criterion + " — " + draft.trim(),
    ].join("\n\n")
    const order = ((index * 7 + round * 13 + 6) % 14) + 1
    const active = blocks[step]
    const choices = order & (1 << step) ? [1,0] : [0,1]

    if (submitted && !editing) return <div className="space-y-4 text-sm leading-6">
        <div className="flex items-center justify-between gap-2">
            <strong>{t("Первая попытка", "Перша спроба", "First attempt")}</strong>
            <span className="font-bold text-violet-700 dark:text-violet-300">{points}/40 XP</span>
        </div>
        {blocks.map((block, i) => {
            const correct = picks[i] === 0
            return <div key={block.name} className={"rounded-xl border p-3 " + (correct ? "border-emerald-500/30 bg-emerald-500/5" : "border-amber-500/40 bg-amber-500/5")}>
                <strong>{correct ? "✓" : "✗"} {block.name} · {correct ? 10 : 0} XP</strong>
                <p className="whitespace-pre-wrap">{block.options[picks[i]]}</p>
                {!correct && <p className="mt-2 whitespace-pre-wrap font-semibold">{t("Лучше", "Краще", "Better")} → {block.options[0]}</p>}
                <p className="mt-2 text-xs leading-5 text-muted-foreground">{block.reason}</p>
            </div>
        })}
        <div className="rounded-xl border border-border p-4">
            <strong>{criterion}</strong>
            <p className="mt-1 whitespace-pre-wrap">{draft}</p>
            <p className="mt-2 text-muted-foreground">{t("Сможет ли коллега по этому критерию отличить успех от ошибки? Проверь это самостоятельно.", "Чи зможе колега за цим критерієм відрізнити успіх від помилки? Перевір це самостійно.", "Could a teammate use your criterion to distinguish success from failure? Review it yourself.")}</p>
            {previous && previous !== draft && <details className="mt-2"><summary className="cursor-pointer">{t("Предыдущая версия","Попередня версія","Previous draft")}</summary>{previous}</details>}
            <button onClick={() => {setPrevious(draft); setEditing(true)}} className="mt-2 inline-flex items-center gap-1 font-semibold"><PencilLine size={14}/>{t("Уточнить", "Уточнити", "Revise")}</button>
        </div>
        <details><summary className="cursor-pointer font-semibold">{t("Итоговый промпт с исправлениями", "Підсумковий промпт із виправленнями", "Corrected prompt")}</summary>
            <p className="mt-2 select-all whitespace-pre-wrap rounded-xl bg-muted p-4">{prompt([0,0,0,0])}</p>
        </details>
        <button onClick={() => begin(prompt([0,0,0,0]), points)} className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-3 font-bold text-white hover:bg-violet-700">
            {t("К эксперименту", "До експерименту", "Run experiment")} <ArrowRight size={16}/>
        </button>
    </div>

    return <div className="space-y-4 text-sm leading-6">
        {!editing && <>
            <p>{t("Собери запрос для текущей задачи. Выбирай блоки, по которым можно воспроизвести и проверить вывод. Первый выбор можно менять до отправки.", "Склади запит для поточного завдання. Обирай блоки, за якими можна відтворити й перевірити висновок. До надсилання вибір можна змінювати.", "Build a prompt for the current case. Choose blocks that make the conclusion reproducible and verifiable. Change selections until submission.")}</p>
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                {blocks.map((b,i) => <button key={b.name} onClick={() => setStep(i)} aria-current={step === i ? "step" : undefined}
                    className={"rounded-lg border px-2 py-2 text-xs font-semibold " + (step === i ? "border-violet-500 bg-violet-500/10" : "border-border")}>
                    {picks[i] >= 0 ? "✓" : i+1} · {b.name}
                </button>)}
            </div>
            {active && <fieldset className="min-w-0 space-y-2">
                <legend className="font-bold">{active.name}</legend>
                {choices.map((n,j) => <button key={n} type="button" aria-pressed={picks[step]===n}
                    onClick={() => setPicks(vals => vals.map((v,i) => i===step ? n : v))}
                    className={"flex w-full gap-3 rounded-xl border p-3 text-left transition-colors hover:border-violet-500 " + (picks[step]===n ? "border-violet-500 bg-violet-500/10" : "border-border")}>
                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md bg-muted text-xs font-bold">{picks[step]===n ? <Check size={14}/> : j ? "B" : "A"}</span>
                    <span className="min-w-0 whitespace-pre-wrap">{active.options[n]}</span>
                </button>)}
            </fieldset>}
            {active && <button disabled={picks[step] < 0} onClick={() => setStep(step+1)}
                className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 font-bold text-white hover:bg-violet-700 disabled:opacity-50">
                {blocks[step+1]?.name ?? criterion} <ArrowRight size={15}/>
            </button>}
        </>}
        {(!active || editing) && <>
            {!editing && <div className="rounded-xl bg-muted/60 p-3">
                {blocks.map((b,i) => <button key={b.name} onClick={() => setStep(i)} className="block w-full whitespace-pre-wrap py-1 text-left hover:underline">
                    <strong>{b.name} · </strong>{b.options[picks[i]] ?? t("Выбери вариант", "Обери варіант", "Choose an option")}
                </button>)}
            </div>}
            <label className="block font-bold">{criterion}
                <textarea required maxLength={1600} rows={3} value={draft} onChange={e => setDraft(e.target.value)}
                    placeholder={t("Если …, тест должен показать …", "Якщо …, тест має показати …", "If …, the test should show …")}
                    className="mt-2 block w-full resize-y rounded-xl border border-border bg-background p-3 font-normal focus:outline-violet-500"/>
            </label>
            <p className="text-xs leading-5 text-muted-foreground">{t("Опиши проверяемый результат минимум тремя разными словами. Не вводи личные данные. Текст проверяешь ты, XP начисляются за выбор блоков.", "Опиши результат перевірки щонайменше трьома різними словами. Не додавай особисті дані. Текст перевіряєш ти, XP нараховуються за вибір блоків.", "Describe an observable outcome using at least three distinct words. Omit private data. Review your own text. Only the block choices earn XP.")}</p>
            {!valid && draft && <p role="status" className="text-xs text-amber-700 dark:text-amber-300">{t("Добавь условие и ожидаемое поведение.", "Додай умову й очікувану поведінку.", "Add the condition and expected behaviour.")}</p>}
            <button disabled={!ready} onClick={() => {setSubmitted(true); setEditing(false)}}
                className="rounded-xl bg-violet-600 px-4 py-3 font-bold text-white hover:bg-violet-700 disabled:opacity-50">
                {editing ? t("Сохранить правку", "Зберегти зміну", "Save revision") : t("Проверить блоки", "Перевірити блоки", "Check blocks")}
            </button>
        </>}
    </div>
}
