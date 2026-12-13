"use client"

import { useState } from "react"
import { useLocale } from "next-intl"
import { ShieldCheck, FileSearch, ChevronRight } from "lucide-react"
import type { auditFor } from "./audits"

type AuditCase = ReturnType<typeof auditFor>

export function Audit({ data, mastered, onPass }: { data: AuditCase, mastered: boolean, onPass: () => void }) {
    const locale = useLocale()
    const t = (ru: string, uk: string, en: string) => locale === "ru" ? ru : locale === "uk" ? uk : en
    const [order, setOrder] = useState<number[]>([])
    const [answers, setAnswers] = useState<number[]>([])
    const [step, setStep] = useState(0)
    function start() {
        const variants = [0, 1, 2]
        for (let i = variants.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1))
            ;[variants[i], variants[j]] = [variants[j], variants[i]]
        }
        setStep(0)
        setOrder(variants)
        setAnswers([])
    }
    const verdicts = [t("Подтверждено", "Підтверджено", "Confirmed"), t("Опровергнуто", "Спростовано", "Refuted"), t("Мало данных", "Бракує даних", "Inconclusive")]
    const variant = order[step]
    const decided = answers[step] !== undefined
    const right = answers[step] === variant
    const score = answers.filter((v, i) => v === order[i]).length
    const lines = [data.confirms, data.refutes, t("Конец фрагмента", "Кінець фрагмента", "End of excerpt")]
    return <div className="space-y-3 rounded-xl border border-indigo-500/30 bg-gradient-to-br from-indigo-500/10 to-transparent p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-bold">
            <span className="flex items-center gap-2"><FileSearch size={17} />{t("Аудит вывода AI", "Аудит висновку AI", "Audit the AI claim")}</span>
            {mastered && <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-300"><ShieldCheck size={16} />3/3</span>}
        </div>
        {!order.length ? <>
            <p className="text-sm leading-6">{t("Три независимых запуска. Вывод AI один и тот же. Найди, когда ему можно доверять.", "Три незалежні запуски. Висновок AI однаковий. З’ясуй, коли йому можна довіряти.", "Three independent runs, one AI claim. Decide when to trust it.")}</p>
            <button onClick={start} className="inline-flex items-center gap-1 text-sm font-bold text-violet-700 dark:text-violet-300">
                {t("Начать сложный раунд", "Почати складний раунд", "Start expert round")} <ChevronRight size={16} />
            </button>
        </> : <>
            <p className="text-sm"><strong>AI · {step+1}/3</strong> — {data.claim}</p>
            <pre className="whitespace-pre-wrap rounded-lg bg-slate-950 p-3 text-xs leading-6 text-cyan-200">{data.sample}{"\n"}{lines[variant]}</pre>
            <div className="flex flex-wrap gap-2">
                {verdicts.map((label, i) => <button key={label} disabled={decided} onClick={() => {
                    setAnswers(prev => [...prev, i])
                    if (step === 2 && score === 2 && i === variant) onPass()
                }} className={`rounded-lg border px-3 py-2 text-xs font-bold enabled:hover:border-violet-500 ${decided && variant === i ? "border-emerald-500 bg-emerald-500/10" : answers[step] === i ? "border-rose-500 bg-rose-500/10" : "border-border bg-background"}`}>{label}</button>)}
            </div>
            {decided && <div role="status" className="space-y-2 text-sm">
                <strong>{right ? "✓ " : "✗ "}{verdicts[variant]} · {score}/{step+1}</strong>
                <p>{variant === 2
                    ? t("Ключевой строки нет. Запроси полную запись. Отсутствие подтверждения не доказывает обратное.", "Ключового рядка немає. Запитай повний запис. Відсутність підтвердження не доводить протилежного.", "The decisive record is missing. Request the full log. Missing confirmation does not disprove a claim.")
                    : t("Сопоставь последнюю строку с критерием.", "Зістав останній рядок із критерієм.", "Compare the last record with the criterion.")} <code>{data.rule}</code></p>
                <button className="font-bold text-violet-700 dark:text-violet-300" onClick={() => step < 2 ? setStep(step+1) : start()}>
                    {step < 2 ? t("Следующий запуск", "Наступний запуск", "Next run") : t("Повторить аудит", "Повторити аудит", "Retry audit")} →
                </button>
            </div>}
        </>}
    </div>
}
