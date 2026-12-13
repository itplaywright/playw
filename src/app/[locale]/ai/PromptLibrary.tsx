"use client"

import { useEffect, useState } from "react"
import { useLocale } from "next-intl"
import { Copy, Search, Star, X } from "lucide-react"
import { promptPacks } from "./packs"
import type { missionsFor } from "./missions"

export function PromptLibrary({ stack, storageKey, missions, initialMission, initialDraft }: {
    stack: string
    storageKey: string
    missions: ReturnType<typeof missionsFor>
    initialMission: number | null
    initialDraft: string
}) {
    const locale = useLocale()
    const t = (ru: string, uk: string, en: string) => locale === "ru" ? ru : locale === "uk" ? uk : en
    const packs = promptPacks(locale)
    const general = packs.flatMap((p, group) => p.tasks.map(task => ({
        name: p.name, task, format: p.format, group, input: "",
    })))
    const caseLabel = t("Из миссий", "З місій", "From missions")
    const cases = missions.map((m, i) => ({
        name: "QA-" + String(i + 1).padStart(2,"0") + " · " + m.title,
        task: m.ask + ". " + t("Объясни, как проверить вывод на практике.", "Поясни, як перевірити висновок на практиці.", "Explain how to verify the conclusion in practice."),
        input: m.brief + "\n" + (m.challenge?.kind === "code" ? m.challenge.items.join("\n") : m.evidence),
        format: t("Дай наблюдения, две возможные причины и минимальную проверку для каждой. Укажи, какой результат опровергнет гипотезу.",
            "Наведи спостереження, дві можливі причини й мінімальну перевірку для кожної. Вкажи, який результат спростує гіпотезу.",
            "List observations, two possible causes and a minimal check for each. State what result would disprove the hypothesis."),
        group: packs.length,
    }))
    const entries = [...general, ...cases].map((item, id) => ({ ...item, id }))
    const initial = initialMission === null ? null : entries[general.length + initialMission]
    const [stars, setStars] = useState<number[]>([])
    const [group, setGroup] = useState(-1)
    const [query, setQuery] = useState("")
    const [selected, setSelected] = useState<number | null>(initial?.id ?? null)
    const [context, setContext] = useState(initial?.input ?? "")
    const [goal, setGoal] = useState(initialDraft || initial?.task || "")
    const [format, setFormat] = useState(initial?.format ?? "")
    const [notice, setNotice] = useState("")
    const key = storageKey + ":stars"
    useEffect(() => {
        try {
            const saved = JSON.parse(localStorage.getItem(key) || "[]")
            if (Array.isArray(saved)) setStars(saved.filter(Number.isInteger))
        } catch { /* The current tab still supports favorites. */ }
    }, [key])
    const filtered = entries.filter(e => (group === -1 || (group === -2 ? stars.includes(e.id) : group === e.group))
        && (e.name+" "+e.task+" "+e.format).toLowerCase().includes(query.trim().toLowerCase()))
    const entry = selected === null ? null : entries[selected]
    const prompt = [
        t("Ты Senior QA Engineer. Рабочий стек", "Ти Senior QA Engineer. Робочий стек", "Act as a senior QA engineer. Project stack") + " — " + stack + ".",
        goal.trim(), context.trim() || t("[Вставь обезличенные данные]", "[Встав знеособлені дані]", "[Insert sanitized input]"),
        format.trim(), t("Если информации недостаточно, сначала задай уточняющий вопрос.", "Якщо даних бракує, спочатку постав уточнювальне запитання.", "If key information is missing, ask a clarifying question first."),
    ].join("\n\n")
    const favorite = t("Избранное", "Обране", "Favorites")
    return <div>
        <div className="mb-4 flex items-center gap-3 rounded-xl border border-border bg-card px-4">
            <Search size={17} className="shrink-0 text-muted-foreground" />
            <input value={query} type="search" onChange={e => setQuery(e.target.value)}
                placeholder={t("Найти промпт", "Знайти промпт", "Search prompts")}
                className="min-w-0 flex-1 bg-transparent py-3 text-sm outline-none" />
            <span className="font-mono text-xs">{filtered.length} / {entries.length}</span>
        </div>
        <div className="mb-5 flex flex-wrap gap-2">
            {[favorite, t("Все", "Усі", "All"), ...packs.map(p => p.name), caseLabel].map((name, i) =>
                <button key={name} aria-pressed={group === i-2} onClick={() => setGroup(i-2)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold ${group === i-2 ? "border-violet-500 bg-violet-600 text-white" : "border-border hover:border-violet-400"}`}>
                    {i === 0 && <Star size={13} />}{name}
                </button>)}
        </div>
        {!filtered.length && <p className="py-8 text-center text-muted-foreground">{group === -2 && !stars.length ? t("Отметь нужный промпт звёздочкой.", "Познач потрібний промпт зірочкою.", "Star a prompt to save it here.") : t("Ничего не найдено", "Нічого не знайдено", "No results")}</p>}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map(e => <article key={e.id} className="flex flex-col rounded-2xl border border-border bg-card p-5 hover:border-violet-500/50">
                <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-violet-700 dark:text-violet-300">{e.name} · {String(e.id+1).padStart(2,"0")}</span>
                    <button aria-label={favorite + " " + (e.id+1)} aria-pressed={stars.includes(e.id)} className="p-2" onClick={() => {
                        const next = stars.includes(e.id) ? stars.filter(id => id !== e.id) : [...stars, e.id]
                        setStars(next)
                        try { localStorage.setItem(key, JSON.stringify(next)) } catch { /* In-memory only. */ }
                    }}><Star size={17} className={stars.includes(e.id) ? "fill-amber-400 text-amber-400" : "text-muted-foreground"} /></button>
                </div>
                <button className="flex flex-1 flex-col justify-between gap-5 text-left text-sm leading-6" onClick={() => {
                    setSelected(e.id); setGoal(e.task); setFormat(e.format); setContext(e.input); setNotice("")
                }}>
                    <span>{e.task}</span>
                    <span className="text-xs font-bold text-muted-foreground">{t("Настроить промпт", "Налаштувати промпт", "Customize prompt")} →</span>
                </button>
            </article>)}
        </div>
        {entry && <dialog ref={el => { if (el && !el.open) el.showModal() }} onClose={() => setSelected(null)}
            className="m-auto max-h-[90dvh] w-[94vw] max-w-2xl overflow-y-auto rounded-2xl border border-border bg-card p-5 text-foreground backdrop:bg-black/70 sm:p-7">
            <div className="mb-4 flex items-center justify-between">
                <strong>{entry.name} · {stack}</strong>
                <button onClick={() => setSelected(null)} aria-label={t("Закрыть", "Закрити", "Close")} className="p-2"><X size={18} /></button>
            </div>
            <div onChange={() => setNotice("")}>
                {([ [t("Задача", "Завдання", "Task"), goal, setGoal],
                    [t("Контекст без секретов и личных данных", "Контекст без секретів і особистих даних", "Context without secrets or personal data"), context, setContext],
                    [t("Формат ответа", "Формат відповіді", "Response format"), format, setFormat] ] as const).map(([label, value, update]) =>
                    <label key={label} className="mb-3 block text-sm font-semibold">{label}
                        <textarea rows={3} value={value} onChange={e => update(e.target.value)} className="mt-1 block w-full rounded-xl border border-border bg-background p-3 font-normal" />
                    </label>)}
            </div>
            <pre className="select-all whitespace-pre-wrap rounded-xl bg-slate-950 p-4 text-xs leading-5 text-slate-100 [overflow-wrap:anywhere]">{prompt}</pre>
            <div className="mt-4 flex flex-wrap items-center gap-3">
                <button disabled={!goal.trim()} onClick={async () => {
                    try { await navigator.clipboard.writeText(prompt); setNotice(t("Скопировано", "Скопійовано", "Copied")) }
                    catch { setNotice(t("Выдели текст и скопируй вручную", "Виділи текст і скопіюй вручну", "Select the text and copy manually")) }
                }} className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-bold text-white">
                    <Copy size={15} />{t("Скопировать", "Скопіювати", "Copy")}
                </button>
                <span role="status" className="text-sm">{notice}</span>
            </div>
        </dialog>}
    </div>
}
