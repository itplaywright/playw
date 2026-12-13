"use client"

import { useState } from "react"
import { useLocale } from "next-intl"
import { Bot, ChevronRight, CreditCard, FlaskConical, Play, Terminal } from "lucide-react"
import type { missionsFor } from "./missions"
import { promptLesson } from "./coach"
import { PromptCoach } from "./PromptCoach"

type Mission = ReturnType<typeof missionsFor>[number]

function useCopy() {
    const locale = useLocale()
    return (ru: string, uk: string, en: string) => locale === "ru" ? ru : locale === "uk" ? uk : en
}

export function Briefing({ mission, index, step, advance, begin, round }: {
    mission: Mission, index: number, step: number, advance: (step: number) => void, round: number, begin: (text: string, points: number) => void
}) {
    const t = useCopy()
    const lesson = promptLesson(useLocale(), mission, index)
    const demo = mission.lesson
    const lead = ["Alex", "Maya", "Leo"][index % 3]
    const role = ["QA Lead", "Frontend", "Product"][index % 3]
    return <div className="space-y-4">
        {step === 0 && <>
        <div className="rounded-xl border border-violet-500/25 bg-violet-500/5 p-4 text-sm leading-6">
            <strong>{t("Цель", "Мета", "Goal")} · </strong>{lesson.goal}
            <p className="mt-2">{demo.theory}</p>
        </div>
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
        <p className="text-xs leading-5 text-muted-foreground">{t("За четыре блока промпта можно получить 40 XP, за практику и аудит по 30 XP. Сохраняется лучший результат.", "За чотири блоки промпту можна отримати 40 XP, за практику й аудит по 30 XP. Зберігається найкращий результат.", "Earn 40 XP for the four prompt blocks and 30 XP each for practice and audit. Your best score counts.")}</p>
        <button onClick={() => advance(1)} className="rounded-xl bg-violet-600 px-4 py-3 text-sm font-bold text-white">{t("Разобрать пример", "Розібрати приклад", "Explore example")} →</button>
        </>}
        {step === 1 && <>
            <h3 className="flex items-center gap-2 text-sm font-bold"><Bot size={18}/>{t("Учебный пример · другой запуск", "Навчальний приклад · інший запуск", "Worked example · a different run")}</h3>
            <pre className="whitespace-pre-wrap rounded-xl bg-slate-950 p-4 font-mono text-sm leading-6 text-cyan-200">{demo.input}</pre>
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4 text-sm leading-6">
                <strong>{t("Запрос с пробелом", "Чого бракує в запиті", "Incomplete prompt")}</strong>
                <p>{demo.weak}</p>
                <p className="mt-1 text-muted-foreground">QA Copilot · {demo.partial}</p>
            </div>
            <div className="space-y-2 rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4 text-sm leading-6">
                <strong>{t("Проверяемый запрос", "Запит, який можна перевірити", "Verifiable request")}</strong>
                <p>{demo.instruction} {lesson.demoRequest}</p>
            </div>
            <div className="text-sm leading-6">
                <h4 className="mb-2 font-bold">{t("Пример ответа симулятора", "Приклад відповіді симулятора", "Simulated reply")}</h4>
                {demo.patch ? <>
                    <p>{demo.finding} <code>{demo.observation}</code></p>
                    <pre className="my-3 whitespace-pre-wrap rounded-xl bg-slate-950 p-4 font-mono text-sm text-emerald-300">{demo.patch}</pre>
                    <p>{demo.verify}</p>
                </> : <table className="w-full table-fixed text-left text-xs leading-5 sm:text-sm">
                    <thead className="bg-muted"><tr>{[t("Факт","Факт","Fact"), t("Вывод","Висновок","Inference"), t("Проверка","Перевірка","Check")].map(h =>
                        <th key={h} scope="col" className="p-2">{h}</th>)}</tr></thead>
                    <tbody><tr className="border-b border-border align-top">
                        <td className="p-2 font-mono text-xs leading-5">{demo.observation}</td>
                        <td className="p-2">{demo.finding}</td>
                        <td className="p-2">{demo.verify}</td>
                    </tr></tbody>
                </table>}
            </div>
            <button onClick={() => advance(2)} className="rounded-xl bg-violet-600 px-4 py-3 text-sm font-bold text-white">{t("Попробовать самостоятельно","Спробувати самостійно","Try it yourself")} →</button>
        </>}
        <div hidden={step !== 2}>
            <p className="mb-3 text-sm leading-6">{mission.brief}</p>
            <details className="mb-4 text-sm"><summary className="cursor-pointer">{t("Данные задачи", "Дані завдання", "Case data")}</summary><pre className="mt-2 whitespace-pre-wrap">{lesson.context}</pre></details>
            <PromptCoach round={round} mission={mission} index={index} begin={begin} />
        </div>
        {step > 0 && <button className="block text-sm text-muted-foreground" onClick={() => advance(step-1)}>← {t("Назад","Назад","Back")}</button>}
    </div>
}

export function Experiment({ index, mission }: { index: number, mission: Mission }) {
    const t = useCopy()
    const [attempt, setAttempt] = useState<number | null>(null)
    const [qty, setQty] = useState(1)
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
