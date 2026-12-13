"use client"

import { useEffect, useState } from "react"
import { useLocale } from "next-intl"
import type { auditFor } from "./audits"

type AuditCase = ReturnType<typeof auditFor>
export type Verdict = { variant: number, answer: number }

export function Audit({ data, onSubmit }: { data: AuditCase, onSubmit: (answers: Verdict[], request: number) => void }) {
    const locale = useLocale()
    const t = (ru: string, uk: string, en: string) => locale === "ru" ? ru : locale === "uk" ? uk : en
    const [request, setRequest] = useState(-1)
    const [reverse, setReverse] = useState(false)
    const [order, setOrder] = useState<number[]>([])
    const [answers, setAnswers] = useState<number[]>([-1,-1,-1])
    useEffect(() => {
        const variants = [0,1,2]
        for (let i = 2; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1))
            ;[variants[i], variants[j]] = [variants[j], variants[i]]
        }
        setReverse(Math.random() < 0.5)
        setOrder(variants)
    }, [])
    return <div className="space-y-4">
        <div className="space-y-2 rounded-xl bg-muted/60 p-4 text-sm leading-6">
            <p><strong>QA Copilot · </strong>{data.claim}</p>
            <p>{t("Три независимых запуска. Проверь утверждение по каждому фрагменту. Если фактов недостаточно, отложи вывод.", "Три незалежні запуски. Перевір твердження за кожним фрагментом. Якщо фактів бракує, відклади висновок.", "Three independent runs. Judge the claim using each excerpt. Withhold judgement where evidence is missing.")}</p>
        </div>
        {order.map((variant,i) => <fieldset className="min-w-0 space-y-2" key={variant}>
            <legend className="text-sm font-bold">{t("Запуск","Запуск","Run")} {i+1}</legend>
            <pre className="whitespace-pre-wrap rounded-xl bg-slate-950 p-3 text-xs leading-6 text-cyan-200">{data.sample}{"\n"}{data.lines[variant]}</pre>
            <div className="flex flex-wrap gap-2">
                {data.labels.map((label,n) =>
                    <button key={label} aria-pressed={answers[i] === n}
                        onClick={() => setAnswers(prev => prev.map((a,j) => j===i ? n : a))}
                        className={`rounded-lg border px-3 py-2 text-sm font-semibold ${answers[i] === n ? "border-violet-500 bg-violet-600 text-white" : "border-border hover:border-violet-500"}`}>{label}</button>)}
            </div>
        </fieldset>)}
        <fieldset className="min-w-0 space-y-2">
            <legend className="text-sm font-bold">{t("Какой запрос позволит принять решение по неполному фрагменту?", "Який запит дозволить ухвалити рішення за неповним фрагментом?", "Which follow-up would resolve the incomplete excerpt?")}</legend>
            {(reverse ? [1,0] : [0,1]).map(n => <button key={n} aria-pressed={request === n}
                onClick={() => setRequest(n)}
                className={"block w-full rounded-xl border p-3 text-left text-sm " + (request === n ? "border-violet-500 bg-violet-500/10" : "border-border hover:border-violet-500")}>
                {data.followUp[n]}
            </button>)}
        </fieldset>
        <button disabled={answers.includes(-1) || request < 0} onClick={() => onSubmit(order.map((variant,i) => ({variant, answer: answers[i]})), request)}
            className="rounded-xl bg-violet-600 px-4 py-3 text-sm font-bold text-white disabled:opacity-50">
            {t("Сдать решения", "Здати рішення", "Submit decisions")} →
        </button>
    </div>
}

export function AuditReview({ data, answers, request }: { data: AuditCase, answers: Verdict[], request: number }) {
    const locale = useLocale()
    const t = (ru: string, uk: string, en: string) => locale === "ru" ? ru : locale === "uk" ? uk : en
    return <div className="space-y-3 rounded-xl bg-background p-4 text-sm leading-6">
        <strong>{data.claim}</strong>
        <p>{request === 0 ? "✓" : "✗"} {data.followUp[request]}</p>
        {request !== 0 && <p>{t("Чтобы получить недостающий факт", "Щоб отримати відсутній факт", "To obtain the missing evidence")} → {data.followUp[0]}</p>}
        <p>{t("Критерий","Критерій","Criterion")} · <code>{data.rule}</code></p>
        {answers.map(({variant, answer}, i) => <div key={variant} className="border-t border-border pt-3">
            <p><strong>{i+1}. {answer === variant ? "✓" : "✗"} {data.labels[answer]}</strong>
                {answer !== variant && <span> → {data.labels[variant]}</span>}</p>
            <pre className="my-1 whitespace-pre-wrap text-xs text-muted-foreground">{data.sample}{"\n"}{data.lines[variant]}</pre>
            <p>{variant === 2
                ? t("Этот фрагмент не позволяет проверить критерий. Запроси недостающие данные.", "Цей фрагмент не дає змоги перевірити критерій. Запитай відсутні дані.", "The excerpt cannot establish the criterion. Ask for the missing record.")
                : variant === 0 ? t("Данные соответствуют критерию.", "Дані відповідають критерію.", "The evidence meets the criterion.")
                : t("Данные противоречат критерию.", "Дані суперечать критерію.", "The evidence contradicts the criterion.")}</p>
        </div>)}
    </div>
}
