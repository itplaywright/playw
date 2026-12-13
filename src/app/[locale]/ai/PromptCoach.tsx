"use client"

import { useState } from "react"
import { useLocale } from "next-intl"
import { ArrowRight, PencilLine } from "lucide-react"
import { promptLesson } from "./coach"
import type { missionsFor } from "./missions"

type Mission = ReturnType<typeof missionsFor>[number]

export function PromptCoach({ mission, index, begin }: {
    mission: Mission
    index: number
    begin: (text: string) => void
}) {
    const locale = useLocale()
    const t = (ru: string, uk: string, en: string) => locale === "ru" ? ru : locale === "uk" ? uk : en
    const lesson = promptLesson(locale, mission, index)
    const [draft, setDraft] = useState("")
    const [previous, setPrevious] = useState("")
    const [review, setReview] = useState(false)
    const [checked, setChecked] = useState<number[]>([])
    const hints = [lesson.context, mission.ask, mission.sim.focused, lesson.format]
    if (!review) return <div className="space-y-3">
        <label className="block text-sm font-bold">{t("Напиши свой запрос", "Напиши власний запит", "Write your own prompt")}
            <textarea rows={5} maxLength={1600} value={draft} onChange={e => setDraft(e.target.value)}
                placeholder={t("Ситуация… Проверь… Используй данные… Представь ответ в виде…", "Ситуація… Перевір… Використай дані… Подай відповідь як…", "Situation… Check… Use evidence from… Present the result as…")}
                className="mt-2 block w-full rounded-xl border border-border bg-background p-3 text-sm font-normal leading-6 focus:outline-violet-500" />
        </label>
        <div className="flex justify-between gap-3 text-xs text-muted-foreground">
            <span>{t("Черновик остаётся в этой вкладке. Не добавляй личные данные.", "Чернетка залишається в цій вкладці. Не додавай особисті дані.", "This draft stays in this tab. Leave out personal information.")}</span>
            <span>{draft.length}/1600</span>
        </div>
        <button disabled={!draft.trim()} onClick={() => {setChecked([]); setReview(true)}}
            className="rounded-xl bg-violet-600 px-4 py-3 text-sm font-bold text-white disabled:opacity-50">
            {t("Сравнить с примером", "Порівняти з прикладом", "Compare with example")} →
        </button>
    </div>
    return <div className="space-y-4 text-sm leading-6">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {[[t("Твой запрос","Твій запит","Your prompt"),draft], [t("Пример","Приклад","Example"),lesson.example]].map(([title,text]) =>
                <div key={title} className="rounded-xl bg-muted/60 p-3"><strong>{title}</strong><p className="mt-2 whitespace-pre-wrap">{text}</p></div>)}
        </div>
        {previous && previous.trim() !== draft.trim() && <details><summary className="cursor-pointer">{t("Предыдущая версия","Попередня версія","Previous draft")}</summary><p className="whitespace-pre-wrap">{previous}</p></details>}
        <p>{t("Отметь, что уже есть в твоём запросе. Для остальных пунктов оставь подсказки открытыми. Это самопроверка без баллов.", "Познач, що вже є у твоєму запиті. Для решти залиш підказки відкритими. Це самоперевірка без балів.", "Tick what you included. Leave the remaining hints open. This is an ungraded self-check.")}</p>
        {lesson.checks.map((question,i) => <div key={question}>
            <label className="flex cursor-pointer items-start gap-2 font-medium">
                <input type="checkbox" className="mt-1 h-4 w-4 shrink-0 accent-violet-600" checked={checked.includes(i)}
                    onChange={e => setChecked(e.target.checked ? [...checked,i] : checked.filter(n => n !== i))} />{question}
            </label>
            {!checked.includes(i) && <p className="ml-6 whitespace-pre-wrap text-xs leading-5 text-muted-foreground">{hints[i]}</p>}
        </div>)}
        <div className="flex flex-wrap items-center justify-between gap-3">
            <button className="inline-flex items-center gap-2 font-semibold" onClick={() => {setPrevious(draft); setReview(false)}}><PencilLine size={16}/>{t("Улучшить запрос","Покращити запит","Revise prompt")}</button>
            <button onClick={() => begin(draft.trim())} className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 font-bold text-white">
                {t("К эксперименту","До експерименту","Run experiment")} <ArrowRight size={16}/>
            </button>
        </div>
    </div>
}
