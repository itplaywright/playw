"use client"

import { useEffect, useState } from "react"
import { useLocale } from "next-intl"
import { ArrowLeft, Check, Copy, Lock, RotateCcw, Sparkles } from "lucide-react"
import { Link } from "@/i18n/routing"
import type { lessonsFor } from "./lessons"

type Lessons = ReturnType<typeof lessonsFor>
type Props = { stack: string, lessons: Lessons, titles: string[], storageKey: string }

export default function Workshop({ stack, lessons, titles, storageKey }: Props) {
    const locale = useLocale()
    const t = (uk: string, ru: string, en: string) => locale === "uk" ? uk : locale === "ru" ? ru : en
    const [index, setIndex] = useState(0)
    const [drafts, setDrafts] = useState(lessons)
    const [done, setDone] = useState<number[]>([])
    const [status, setStatus] = useState("")
    const lesson = drafts[index]
    const prompt = [`Playwright · ${stack}`, lesson.context, lesson.task, lesson.format].join("\n\n")
    const fields = [
        ["context", t("Контекст", "Контекст", "Context")],
        ["task", t("Завдання та перевірки", "Задача и проверки", "Task and assertions")],
        ["format", t("Формат відповіді", "Формат ответа", "Response format")],
    ] as const
    const valid = fields.every(([field]) => lesson[field].trim())
    const changed = fields.some(([field]) => lesson[field].trim() !== lessons[index][field])
    useEffect(() => {
        try {
            const saved = JSON.parse(localStorage.getItem(storageKey) || "[]")
            if (Array.isArray(saved)) setDone(saved.filter(Number.isInteger))
        } catch { /* Storage may be disabled. */ }
    }, [storageKey])

    function update(value: Lessons[number]) {
        setDrafts(prev => prev.map((item, i) => i === index ? value : item))
        setStatus("")
    }

    function complete() {
        const next = [...new Set([...done, index])]
        setDone(next)
        try { localStorage.setItem(storageKey, JSON.stringify(next)) } catch { /* Keep session progress. */ }
        setStatus("")
        if (index + 1 < lessons.length) setIndex(index + 1)
    }

    async function copy() {
        try {
            await navigator.clipboard.writeText(prompt)
            setStatus(t("Скопійовано", "Скопировано", "Copied"))
        } catch {
            setStatus(t("Виділіть текст і скопіюйте вручну", "Выделите текст и скопируйте вручную", "Select the text and copy manually"))
        }
    }

    return (
        <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-8">
            <Link href="/dashboard" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
                <ArrowLeft size={16} />{t("До курсу", "К курсу", "Back to course")}
            </Link>
            <div className="my-6 flex flex-wrap items-center gap-4">
                <h1 className="flex items-center gap-3 text-3xl font-bold tracking-tight">
                    <Sparkles className="text-violet-500" />{t("AI для QA", "AI для QA", "AI for QA")}
                </h1>
                <span className="rounded-full bg-violet-500/10 px-3 py-1 text-sm font-medium text-violet-700 dark:text-violet-300">{stack}</span>
            </div>
            <div className="grid items-start gap-6 lg:grid-cols-[18rem_1fr]">
                <nav className="rounded-2xl border border-border bg-card p-3">
                    <div className="flex justify-between px-3 py-3 text-sm font-semibold">
                        {t("Уроки", "Уроки", "Lessons")}
                        <span>{lessons.filter((_, i) => done.includes(i)).length} / {lessons.length}</span>
                    </div>
                    {titles.map((title, i) => (
                        <button key={title} disabled={i >= lessons.length} aria-current={index === i ? "step" : undefined}
                            onClick={() => { setIndex(i); setStatus("") }}
                            className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm disabled:opacity-50 ${index === i ? "bg-violet-500/10 font-semibold text-violet-700 dark:text-violet-300" : "enabled:hover:bg-muted"}`}>
                            <span className="w-4 shrink-0 font-mono text-xs">
                                {i >= lessons.length ? <Lock size={14} /> : done.includes(i) ? <Check size={16} className="text-emerald-500" /> : String(i + 1).padStart(2, "0")}
                            </span>{title}
                        </button>
                    ))}
                    {titles.length > lessons.length && (
                        <Link href="/pricing" className="mt-3 block rounded-xl border border-violet-500/30 p-3 text-center text-sm font-medium hover:bg-violet-500/10">
                            {t("Усі уроки", "Все уроки", "All lessons")} · Base, Pro, B2B →
                        </Link>
                    )}
                </nav>
                <section className="min-w-0 rounded-2xl border border-border bg-card p-5 sm:p-7">
                    <h2 className="text-xl font-bold">{lesson.title}</h2>
                    <p className="mt-2 text-sm leading-6 text-muted-foreground">{lesson.tip}</p>
                    <p className="my-5 rounded-xl bg-violet-500/10 p-4 text-sm leading-6">
                        <strong>{t("Практика", "Практика", "Practice")} · </strong>{lesson.practice}
                    </p>
                    {fields.map(([key, label]) => (
                        <label key={key} className="mb-4 block text-sm font-semibold">{label}
                            <textarea rows={2} value={lesson[key]} maxLength={2000}
                                onChange={e => update({ ...lesson, [key]: e.target.value })}
                                className="mt-2 block min-h-20 w-full rounded-xl border border-border bg-background p-3 font-normal leading-6 focus:outline-violet-500" />
                        </label>
                    ))}
                    <button onClick={() => update(lessons[index])} className="inline-flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground">
                        <RotateCcw size={14} />{t("Відновити приклад", "Вернуть пример", "Restore example")}
                    </button>
                    <div className="mt-5 rounded-xl bg-slate-950 p-5 text-slate-100">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-semibold">
                            {t("Ваш промпт", "Ваш промпт", "Your prompt")}
                            <button disabled={!valid} onClick={copy} className="flex items-center gap-2 rounded-lg bg-white/10 px-3 py-2 hover:bg-white/20 disabled:opacity-50">
                                <Copy size={14} />{t("Копіювати", "Копировать", "Copy")}
                            </button>
                        </div>
                        <p aria-live="polite" className="text-xs text-violet-300">{status}</p>
                        <pre className="mt-4 whitespace-pre-wrap break-words text-sm leading-6">{prompt}</pre>
                    </div>
                    <p className="mt-4 text-xs leading-5 text-muted-foreground">
                        {t("Змініть приклад і заповніть усі поля. Перед копіюванням видаліть секрети й особисті дані. Прогрес зберігається у цьому браузері.",
                            "Измените пример и заполните все поля. Перед копированием удалите секреты и личные данные. Прогресс сохраняется в этом браузере.",
                            "Edit the example and fill in every field. Remove secrets and personal data before copying. Progress is saved in this browser.")}
                    </p>
                    <button disabled={!valid || !changed} onClick={complete}
                        className="mt-5 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-3 text-sm font-semibold text-white hover:bg-violet-700 disabled:opacity-50">
                        <Check size={16} />{done.includes(index) ? t("Виконано", "Выполнено", "Completed") : t("Позначити виконаним", "Отметить выполненным", "Mark complete")}
                    </button>
                </section>
            </div>
        </div>
    )
}
